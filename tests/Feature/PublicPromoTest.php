<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Promo;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\TestCase;

class PublicPromoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::create(2026, 11, 24, 12, 0, 0, 'Asia/Jakarta'));

        // Hanya tabel yang dibutuhkan. RefreshDatabase tidak dipakai karena
        // migration snapshot transaksi yang belum di-commit saat ini mencoba
        // menambahkan created_at yang sudah ada.
        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->string('role')->default('visitor');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable();
            $table->string('action')->index();
            $table->string('entity_type')->nullable();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table): void {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('promos', function (Blueprint $table): void {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('discount_percent', 8, 2)->nullable();
            $table->decimal('discount_amount', 10, 2)->nullable();
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('status', ['active', 'inactive'])->default('inactive');
            $table->enum('discount_type', ['percent', 'fixed'])->nullable();
            $table->decimal('discount_value', 8, 2)->nullable();
            $table->date('start_at')->nullable();
            $table->date('end_at')->nullable();
            $table->boolean('is_active')->default(false);
            $table->integer('priority')->default(0);
            $table->enum('applies_to', ['all', 'ticket', 'vehicle'])->default('all');
            $table->decimal('min_purchase', 10, 2)->nullable();
            $table->decimal('max_discount', 10, 2)->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function makePromo(array $overrides = []): Promo
    {
        $start = $overrides['start_at'] ?? '2026-11-20';
        $end = $overrides['end_at'] ?? '2026-11-30';

        return Promo::create(array_merge([
            'code' => 'PROMO-'.Str::upper(Str::random(8)),
            'name' => 'Promo Nataru',
            'description' => 'Potongan harga untuk liburan akhir tahun.',
            'discount_type' => 'percent',
            'discount_value' => 15,
            'start_at' => $start,
            'end_at' => $end,
            'is_active' => true,
            'priority' => 0,
            'applies_to' => 'all',
            'start_date' => $start,
            'end_date' => $end,
            'status' => 'active',
        ], $overrides));
    }

    public function test_anonymous_visitor_can_read_public_promos(): void
    {
        $this->makePromo(['name' => 'Promo Berlangsung']);

        $response = $this->getJson('/api/v1/promos');

        $response->assertOk()->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.name', 'Promo Berlangsung');
    }

    public function test_response_only_contains_publishable_fields(): void
    {
        $this->makePromo();

        $payload = $this->getJson('/api/v1/promos')->json('data.0');

        $this->assertSame([
            'name',
            'description',
            'discount_label',
            'start_at',
            'end_at',
            'period_label',
            'display_status',
            'display_status_label',
        ], array_keys($payload));

        $this->assertArrayNotHasKey('code', $payload);
        $this->assertArrayNotHasKey('created_by', $payload);
        $this->assertArrayNotHasKey('priority', $payload);
        $this->assertArrayNotHasKey('min_purchase', $payload);
        $this->assertArrayNotHasKey('start_date', $payload);
        $this->assertArrayNotHasKey('status', $payload);
        $this->assertArrayNotHasKey('deleted_at', $payload);
    }

    public function test_ongoing_promo_is_marked_as_ongoing(): void
    {
        $this->makePromo();

        $payload = $this->getJson('/api/v1/promos')->json('data.0');

        $this->assertSame('ongoing', $payload['display_status']);
        $this->assertSame('Sedang berlangsung', $payload['display_status_label']);
        $this->assertSame('20 Nov 2026 – 30 Nov 2026', $payload['period_label']);
        $this->assertSame('Diskon 15%', $payload['discount_label']);
    }

    public function test_percent_label_keeps_trailing_zero_on_whole_numbers(): void
    {
        $this->makePromo(['discount_value' => 20]);

        $payload = $this->getJson('/api/v1/promos')->json('data.0');

        $this->assertSame('Diskon 20%', $payload['discount_label']);
    }

    public function test_upcoming_promo_across_new_year_is_still_visible(): void
    {
        $this->makePromo([
            'name' => 'Promo Nataru',
            'start_at' => '2026-12-24',
            'end_at' => '2027-01-03',
            'start_date' => '2026-12-24',
            'end_date' => '2027-01-03',
        ]);

        $payload = $this->getJson('/api/v1/promos')->json('data.0');

        $this->assertSame('upcoming', $payload['display_status']);
        $this->assertSame('Segera hadir', $payload['display_status_label']);
        $this->assertSame('24 Des 2026 – 3 Jan 2027', $payload['period_label']);
        $this->assertSame('2026-12-24', $payload['start_at']);
        $this->assertSame('2027-01-03', $payload['end_at']);
    }

    public function test_expired_promo_is_hidden(): void
    {
        $this->makePromo([
            'start_at' => '2026-11-01',
            'end_at' => '2026-11-23',
            'start_date' => '2026-11-01',
            'end_date' => '2026-11-23',
        ]);

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_inactive_promo_is_hidden(): void
    {
        $this->makePromo([
            'is_active' => false,
            'status' => 'inactive',
        ]);

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_promo_with_invalid_date_range_is_hidden(): void
    {
        $this->makePromo([
            'start_at' => '2026-12-01',
            'end_at' => '2026-11-01',
            'start_date' => '2026-12-01',
            'end_date' => '2026-11-01',
        ]);

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_deleted_promo_is_hidden(): void
    {
        $promo = $this->makePromo();
        $promo->delete();

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_ongoing_promos_come_before_upcoming_promos(): void
    {
        $this->makePromo([
            'name' => 'Promo Nataru',
            'start_at' => '2026-12-24',
            'end_at' => '2027-01-03',
            'start_date' => '2026-12-24',
            'end_date' => '2027-01-03',
        ]);
        $this->makePromo(['name' => 'Promo Berlangsung']);

        $response = $this->getJson('/api/v1/promos');

        $this->assertSame('Promo Berlangsung', $response->json('data.0.name'));
        $this->assertSame('Promo Nataru', $response->json('data.1.name'));
    }

    public function test_admin_changes_are_immediately_visible_on_public_endpoint(): void
    {
        $admin = User::factory()->create(['role' => Role::Admin]);
        $headers = ['Authorization' => 'Bearer '.$admin->createToken('test')->plainTextToken];

        $payload = [
            'code' => 'NATARU-2026',
            'name' => 'Promo Nataru',
            'description' => 'Liburan akhir tahun.',
            'discount_type' => 'percent',
            'discount_value' => '15',
            'start_at' => '2026-12-24',
            'end_at' => '2027-01-03',
            'is_active' => true,
            'priority' => 1,
            'applies_to' => 'all',
        ];

        $created = $this->withHeaders($headers)->postJson('/api/v1/admin/promos', $payload);
        $created->assertCreated();

        $this->getJson('/api/v1/promos')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Promo Nataru')
            ->assertJsonPath('data.0.display_status', 'upcoming');

        $id = $created->json('data.id');

        $this->withHeaders($headers)
            ->putJson('/api/v1/admin/promos/'.$id, array_merge($payload, ['is_active' => false]))
            ->assertOk();

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');

        $this->withHeaders($headers)
            ->putJson('/api/v1/admin/promos/'.$id, $payload)
            ->assertOk();

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(1, 'data');

        $this->withHeaders($headers)
            ->deleteJson('/api/v1/admin/promos/'.$id)
            ->assertOk();

        $this->getJson('/api/v1/promos')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_admin_crud_endpoints_are_still_protected(): void
    {
        $this->getJson('/api/v1/admin/promos')->assertUnauthorized();
        $this->getJson('/api/v1/admin/promos/active')->assertUnauthorized();
        $this->postJson('/api/v1/admin/promos', [])->assertUnauthorized();
    }
}
