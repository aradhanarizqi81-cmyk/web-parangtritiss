<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Payment;
use App\Models\Promo;
use App\Models\Transaction;
use App\Models\User;
use App\Models\VehicleType;
use Database\Seeders\TariffSeeder;
use Database\Seeders\VehicleTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Testing\TestResponse;
use Illuminate\Support\Str;
use Tests\TestCase;

class PromoPricingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(TariffSeeder::class);
        $this->seed(VehicleTypeSeeder::class);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function setNow(string $date): void
    {
        Carbon::setTestNow(Carbon::createFromFormat('Y-m-d', $date, 'Asia/Jakarta')->setTime(9, 0));
    }

    private function createPromo(array $overrides = []): Promo
    {
        $start = $overrides['start_at'] ?? '2026-12-21';
        $end = $overrides['end_at'] ?? '2027-01-04';

        return Promo::create(array_merge([
            'code' => 'PROMO-'.Str::upper(Str::random(8)),
            'name' => 'Spesial libur nataru',
            'description' => 'Promo regression.',
            'discount_type' => 'percent',
            'discount_value' => 20,
            'start_at' => $start,
            'end_at' => $end,
            'is_active' => true,
            'priority' => 0,
            'applies_to' => 'ticket',
            'min_purchase' => 60000,
            'max_discount' => 20,
            // Kolom legacy masih NOT NULL pada migration awal promo.
            'start_date' => $start,
            'end_date' => $end,
            'status' => 'active',
            'discount_percent' => 20,
            'discount_amount' => null,
        ], $overrides));
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(string $visitDate, int $visitorCount = 4): array
    {
        $visitors = [];

        for ($i = 1; $i <= $visitorCount; $i++) {
            $visitors[] = [
                'full_name' => 'Wisatawan '.$i,
                'nik' => sprintf('320123456789%04d', $i),
            ];
        }

        return [
            'visit_date' => $visitDate,
            'visitors' => $visitors,
            'vehicles' => [
                [
                    'vehicle_type_id' => (int) VehicleType::where('code', 'car')->value('id'),
                    'quantity' => 1,
                ],
            ],
        ];
    }

    private function book(array $payload): TestResponse
    {
        $visitor = User::factory()->create(['role' => Role::Visitor]);
        $this->app['auth']->forgetGuards();

        return $this->withToken($visitor->createToken('test')->plainTextToken)
            ->postJson('/api/v1/bookings', $payload);
    }

    public function test_eligible_promo_is_applied_to_a_new_booking(): void
    {
        $this->setNow('2026-12-21');
        $promo = $this->createPromo();

        $response = $this->book($this->payload('2026-12-21'));

        $response->assertCreated()
            ->assertJsonPath('data.visitor_total', 60000)
            ->assertJsonPath('data.vehicle_total', 5000)
            ->assertJsonPath('data.subtotal_before_discount', 65000)
            ->assertJsonPath('data.discount_base', 60000)
            ->assertJsonPath('data.discount_amount', 12000)
            ->assertJsonPath('data.total_amount', 53000)
            ->assertJsonPath('data.promo.id', $promo->id)
            ->assertJsonPath('data.promo.name', 'Spesial libur nataru')
            ->assertJsonPath('data.promo.applies_to', 'ticket')
            ->assertJsonPath('data.promo_skip_reason', null);

        $transaction = Transaction::firstOrFail();

        $this->assertSame(53000, $transaction->total_amount);
        $this->assertSame(12000, $transaction->discount_amount);
        $this->assertSame(60000, $transaction->discount_base);
        $this->assertSame(65000, $transaction->subtotal_before_discount);
        $this->assertSame($promo->id, $transaction->promo_id);
        $this->assertNull($transaction->promo_skip_reason);
        $this->assertSame(53000, Payment::firstOrFail()->amount);

        $audit = AuditLog::where('action', 'booking.created')->firstOrFail();
        $this->assertSame($promo->id, $audit->metadata['promo_id']);
        $this->assertSame(12000, $audit->metadata['discount_amount']);
    }

    public function test_start_date_and_end_date_are_inclusive(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo();

        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 12000);

        $this->setNow('2027-01-04');

        $this->book($this->payload('2027-01-04'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 12000);
    }

    public function test_day_before_promo_start_has_no_discount(): void
    {
        $this->setNow('2026-12-20');
        $this->createPromo();

        $this->book($this->payload('2026-12-20'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 0)
            ->assertJsonPath('data.total_amount', 65000)
            ->assertJsonPath('data.promo', null)
            ->assertJsonPath('data.promo_skip_reason', 'no_active_promo');
    }

    public function test_day_after_promo_end_has_no_discount(): void
    {
        $this->setNow('2027-01-05');
        $this->createPromo();

        $this->book($this->payload('2027-01-05'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 0)
            ->assertJsonPath('data.total_amount', 65000)
            ->assertJsonPath('data.promo_skip_reason', 'no_active_promo');
    }

    public function test_inactive_promo_is_ignored(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo(['is_active' => false, 'status' => 'inactive']);

        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.total_amount', 65000)
            ->assertJsonPath('data.promo_skip_reason', 'no_active_promo');
    }

    public function test_min_purchase_uses_ticket_subtotal_not_total_with_vehicle(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo(['min_purchase' => 60001]);

        // Total transaksi 65.000 lebih besar dari 60.001, tetapi tiketnya 60.000.
        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 0)
            ->assertJsonPath('data.total_amount', 65000)
            ->assertJsonPath('data.promo_skip_reason', 'min_purchase_not_met');
    }

    public function test_one_visitor_below_minimum_has_no_discount(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo();

        $this->book($this->payload('2026-12-21', 1))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 0)
            ->assertJsonPath('data.total_amount', 20000)
            ->assertJsonPath('data.promo_skip_reason', 'min_purchase_not_met');
    }

    public function test_max_discount_is_a_percent_cap(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo([
            'discount_value' => 50,
            'max_discount' => 20,
            'discount_percent' => 50,
        ]);

        // 50% dari 60.000 = 30.000, tetapi plafon 20% = 12.000.
        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.discount_amount', 12000)
            ->assertJsonPath('data.total_amount', 53000);
    }

    public function test_higher_priority_promo_wins(): void
    {
        $this->setNow('2026-12-21');

        $this->createPromo([
            'name' => 'Promo prioritas rendah',
            'priority' => 1,
            'discount_value' => 10,
            'discount_percent' => 10,
        ]);
        $high = $this->createPromo([
            'name' => 'Promo prioritas tinggi',
            'priority' => 9,
            'discount_value' => 5,
            'discount_percent' => 5,
        ]);

        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.promo.id', $high->id)
            ->assertJsonPath('data.discount_amount', 3000)
            ->assertJsonPath('data.total_amount', 62000);
    }

    public function test_booking_without_promo_keeps_normal_total(): void
    {
        $this->setNow('2026-12-21');

        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.subtotal_before_discount', 65000)
            ->assertJsonPath('data.discount_amount', 0)
            ->assertJsonPath('data.total_amount', 65000)
            ->assertJsonPath('data.promo', null)
            ->assertJsonPath('data.promo_skip_reason', 'no_active_promo');

        $this->assertSame(65000, Payment::firstOrFail()->amount);
    }

    public function test_simulated_payment_uses_the_stored_discounted_total(): void
    {
        $this->setNow('2026-12-21');
        $this->createPromo();

        $response = $this->book($this->payload('2026-12-21'));
        $transaction = Transaction::firstOrFail();
        $reference = (string) Payment::firstOrFail()->reference;

        $visitor = User::findOrFail($transaction->user_id);
        $this->app['auth']->forgetGuards();

        $this->withToken($visitor->createToken('test')->plainTextToken)
            ->postJson("/api/v1/bookings/{$transaction->id}/simulate-payment", [
                'outcome' => 'success',
                'reference' => $reference,
            ])
            ->assertOk()
            ->assertJsonPath('data.total_amount', 53000)
            ->assertJsonPath('data.payment.amount', 53000)
            ->assertJsonPath('data.payment.status', 'success');

        $this->assertSame(53000, Payment::firstOrFail()->amount);
        $this->assertSame(4, $transaction->tickets()->count());
    }

    public function test_promo_changes_after_booking_do_not_rewrite_the_snapshot(): void
    {
        $this->setNow('2026-12-21');
        $promo = $this->createPromo();

        $this->book($this->payload('2026-12-21'))
            ->assertCreated()
            ->assertJsonPath('data.total_amount', 53000);

        $promo->update([
            'discount_value' => 50,
            'discount_percent' => 50,
            'is_active' => false,
            'status' => 'inactive',
        ]);

        $transaction = Transaction::firstOrFail();

        $this->assertSame(53000, $transaction->total_amount);
        $this->assertSame(12000, $transaction->discount_amount);
        $this->assertSame(20.0, (float) $transaction->promo_discount_value);
        $this->assertSame('Spesial libur nataru', $transaction->promo_name);
    }
}
