<?php

namespace Database\Seeders;

use App\Models\Order;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $orders = [
            [
                'client_name' => 'ACME Corp',
                'description' => 'Tarjetas de presentación corporativas con logo en alto relieve. Incluye 500 unidades en papel couché 300g.',
                'status' => 'pending',
                'delivery_date' => '2025-11-15',
            ],
            [
                'client_name' => 'Tech Solutions Inc',
                'description' => 'Diseño de catálogo de productos tecnológicos. Formato A4, 24 páginas a color, encuadernación en tapa dura.',
                'status' => 'in_progress',
                'delivery_date' => '2025-11-20',
            ],
            [
                'client_name' => 'Fashion Boutique',
                'description' => 'Flyers promocionales para temporada de verano. Papel brillante, tamaño A5, 1000 unidades.',
                'status' => 'completed',
                'delivery_date' => '2025-11-10',
            ],
            [
                'client_name' => 'Restaurant El Sabor',
                'description' => 'Menús desplegables con tapas personalizadas. Diseño a tres columnas, plastificado mate.',
                'status' => 'pending',
                'delivery_date' => '2025-12-01',
            ],
            [
                'client_name' => 'City Events Organizer',
                'description' => 'Tarjetas de invitación para evento corporativo. Papel pergamino, 200 unidades con sobre personalizado.',
                'status' => 'in_progress',
                'delivery_date' => '2025-11-25',
            ],
            [
                'client_name' => 'Green Energy Co',
                'description' => 'Material gráfico para campaña de conciencia ambiental. Afiches tamaño A2, papel reciclado, 50 unidades.',
                'status' => 'pending',
                'delivery_date' => '2025-12-10',
            ],
            [
                'client_name' => 'MediCare Hospital',
                'description' => 'Folletos informativos sobre servicios médicos. Formato A4 plegable, 2000 unidades.',
                'status' => 'in_progress',
                'delivery_date' => '2025-12-05',
            ],
            [
                'client_name' => 'Sports Arena',
                'description' => 'Programas de partidos deportivos. Formato booklet A5, 32 páginas, 500 unidades.',
                'status' => 'completed',
                'delivery_date' => '2025-11-05',
            ],
            [
                'client_name' => 'BookStore Central',
                'description' => 'Marcadores de libros personalizados con diseño exclusivo. Papel estucado 300g, 1000 unidades.',
                'status' => 'pending',
                'delivery_date' => '2025-12-15',
            ],
            [
                'client_name' => 'Real Estate Pro',
                'description' => 'Brochures inmobiliarios de lujo. Papel couché mate 250g, 8 páginas a color, 300 unidades.',
                'status' => 'in_progress',
                'delivery_date' => '2025-11-30',
            ],
        ];

        foreach ($orders as $order) {
            Order::create($order);
        }
    }
}
