<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'client_name' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['sometimes', 'required', 'string', 'max:500'],
            'status' => ['sometimes', 'required', 'in:pending,in_progress,completed'],
            'delivery_date' => ['sometimes', 'required', 'date', 'after_or_equal:today'],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'client_name.required' => 'El nombre del cliente es obligatorio.',
            'client_name.max' => 'El nombre del cliente no puede exceder los 100 caracteres.',
            'description.required' => 'La descripción es obligatoria.',
            'description.max' => 'La descripción no puede exceder los 500 caracteres.',
            'status.required' => 'El estado es obligatorio.',
            'status.in' => 'El estado debe ser: pending, in_progress o completed.',
            'delivery_date.required' => 'La fecha de entrega es obligatoria.',
            'delivery_date.date' => 'La fecha de entrega debe ser una fecha válida.',
            'delivery_date.after_or_equal' => 'La fecha de entrega debe ser hoy o una fecha futura.',
        ];
    }

    /**
     * Configure the validator instance to add unique rule for client_name + delivery_date.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($this->has('client_name') && $this->has('delivery_date')) {
                $exists = \App\Models\Order::where('client_name', $this->client_name)
                    ->where('delivery_date', $this->delivery_date)
                    ->where('id', '!=', $this->route('order'))
                    ->exists();
                
                if ($exists) {
                    $validator->errors()->add('client_name', 'Ya existe una orden con este cliente y esta fecha de entrega.');
                }
            }
        });
    }
}
