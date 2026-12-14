<?php

namespace App\Http\Requests\Admin;

use App\Models\Promo;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PromoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $promo = $this->route('promo');
        $uniqueCode = Rule::unique('promos', 'code');

        if ($promo instanceof Promo) {
            $uniqueCode->ignore($promo);
        }

        return [
            'code' => ['required', 'string', 'max:50', $uniqueCode],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'discount_type' => ['required', 'in:percent,fixed'],
            'discount_value' => [
                'required',
                'string',
                function ($attribute, $value, $fail) {
                    $type = $this->input('discount_type') ?? 'percent';
                    if ($type === 'percent') {
                        if (!preg_match('/^(\d+(\.\d{1,2})?|100)$/', $value)) {
                            $fail('Untuk tipe persen, nilai harus antara 1-100.');
                        }
                    } elseif ($type === 'fixed') {
                        if (!preg_match('/^\d+(\.\d{1,2})?$/', $value) || (float)$value <= 0) {
                            $fail('Untuk tipe nominal, nilai harus lebih dari 0.');
                        }
                    }
                },
            ],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after_or_equal:start_at'],
            'is_active' => ['required', 'boolean'],
            'priority' => ['integer', 'min:0'],
            'applies_to' => ['required', 'in:all,ticket,vehicle'],
            'min_purchase' => ['nullable', 'string', 'regex:/^\d+(\.\d{1,2})?$/'],
            'max_discount' => [
                'nullable',
                'string',
                'regex:/^\d+(\.\d{1,2})?$/',
                function ($attribute, $value, $fail) {
                    if ($this->input('discount_type') === 'percent' && (float) $value > 100) {
                        $fail('Max diskon persen maksimal 100.');
                    }
                },
            ],
        ];
    }
}