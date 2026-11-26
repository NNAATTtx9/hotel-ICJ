<?php
/*
 * PRACTICE mock of the WSS2025 Module D "WebWanderer" API.
 * This is NOT the official file — field names are a guess. On competition
 * day, open the real hotel.json / exchange.json first and adapt your client.
 *
 * Endpoints:
 *   GET /webwanderer/module_d_api.php/hotel.json
 *   GET /webwanderer/module_d_api.php/exchange.json
 *
 * To check your client isn't hardcoded, switch $DATASET to 2
 * (different prices, order, reviews and image counts — like marking day).
 */

$DATASET = 1;

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');

$path = $_SERVER['PATH_INFO'] ?? '';
if ($path === '' && isset($_SERVER['REQUEST_URI'])) {
    // fallback if PATH_INFO is not set by the server
    $path = '/' . basename(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$datasets = [
    1 => [
        'city' => 'Miami',
        'hotels' => [
            [
                'id' => 1,
                'name' => 'Hampton Inn',
                'distance' => 0.82,
                'price' => 100,
                'amenities' => ['Free WiFi', 'Pool', 'Gym', 'Breakfast', 'Parking'],
                'reviews' => [
                    ['user' => 'Alice', 'rating' => 1, 'comment' => 'Room was noisy and the AC was broken.', 'date' => '2025-01-12'],
                    ['user' => 'Ben',   'rating' => 0, 'comment' => 'Would not stay again.', 'date' => '2025-02-03'],
                ],
            ],
            [
                'id' => 2,
                'name' => 'Homewood',
                'distance' => 1.14,
                'price' => 200,
                'amenities' => ['Free WiFi', 'Kitchen', 'Pool', 'Laundry'],
                'reviews' => [
                    ['user' => 'Chloe', 'rating' => 2,   'comment' => 'Okay for one night.', 'date' => '2025-01-20'],
                    ['user' => 'Daniel','rating' => 1.5, 'comment' => 'Check-in took forever.', 'date' => '2025-02-11'],
                    ['user' => 'Eve',   'rating' => 1,   'comment' => 'Bathroom was dirty.', 'date' => '2025-03-01'],
                ],
            ],
            [
                'id' => 3,
                'name' => 'Miami',
                'distance' => 1.19,
                'price' => 300,
                'amenities' => ['Free WiFi', 'Spa', 'Bar'],
                'reviews' => [
                    ['user' => 'Farid', 'rating' => 3, 'comment' => 'Nice pool, average food.', 'date' => '2025-01-05'],
                    ['user' => 'Grace', 'rating' => 2, 'comment' => 'Staff were unfriendly.', 'date' => '2025-01-28'],
                    ['user' => 'Hiro',  'rating' => 3, 'comment' => 'Decent location.', 'date' => '2025-02-14'],
                    ['user' => 'Ivy',   'rating' => 2, 'comment' => 'Overpriced for what you get.', 'date' => '2025-03-09'],
                ],
            ],
            [
                'id' => 4,
                'name' => 'Tru by Miami West Brickell',
                'distance' => 1.20,
                'price' => 400,
                'amenities' => ['Free WiFi', 'Gym'],
                'reviews' => [
                    ['user' => 'Jack',  'rating' => 4,   'comment' => 'Modern and clean rooms.', 'date' => '2025-01-02'],
                    ['user' => 'Kim',   'rating' => 3,   'comment' => 'Good value.', 'date' => '2025-01-17'],
                    ['user' => 'Leo',   'rating' => 3.5, 'comment' => 'Friendly staff, small rooms.', 'date' => '2025-02-06'],
                    ['user' => 'Mia',   'rating' => 4,   'comment' => 'Loved the lobby games area!', 'date' => '2025-02-22'],
                    ['user' => 'Noah',  'rating' => 3,   'comment' => 'Parking is expensive.', 'date' => '2025-03-15'],
                ],
            ],
            [
                'id' => 5,
                'name' => 'DoubleTree Hotel',
                'distance' => 1.27,
                'price' => 500,
                'amenities' => ['Free WiFi'],
                'reviews' => [
                    ['user' => 'Olivia', 'rating' => 5,   'comment' => 'Warm cookies at check-in!', 'date' => '2025-01-08'],
                    ['user' => 'Pablo',  'rating' => 4.5, 'comment' => 'Amazing bay view.', 'date' => '2025-01-19'],
                    ['user' => 'Quinn',  'rating' => 4,   'comment' => 'Very comfortable beds.', 'date' => '2025-02-02'],
                    ['user' => 'Rina',   'rating' => 5,   'comment' => 'Best stay in Miami.', 'date' => '2025-02-18'],
                    ['user' => 'Sam',    'rating' => 4,   'comment' => 'Great service.', 'date' => '2025-03-04'],
                    ['user' => 'Tara',   'rating' => 4.5, 'comment' => 'Would definitely come back.', 'date' => '2025-03-20'],
                ],
            ],
        ],
    ],
    // Dataset 2: same hotels/images folder, different numbers & order (marking-day style)
    2 => [
        'city' => 'Miami',
        'hotels' => [
            [
                'id' => 1, 'name' => 'DoubleTree Hotel', 'distance' => 2.40, 'price' => 89.5,
                'amenities' => ['Free WiFi', 'Pool', 'Gym'],
                'reviews' => [
                    ['user' => 'Uma', 'rating' => 3, 'comment' => 'Fine.', 'date' => '2025-04-01'],
                ],
            ],
            [
                'id' => 2, 'name' => 'Hampton Inn', 'distance' => 0.35, 'price' => 310,
                'amenities' => ['Free WiFi', 'Breakfast'],
                'reviews' => [
                    ['user' => 'Victor', 'rating' => 5, 'comment' => 'Perfect.', 'date' => '2025-04-02'],
                    ['user' => 'Wendy',  'rating' => 4, 'comment' => 'Great breakfast.', 'date' => '2025-04-05'],
                    ['user' => 'Xavier', 'rating' => 4.5, 'comment' => 'Close to everything.', 'date' => '2025-04-09'],
                ],
            ],
            [
                'id' => 3, 'name' => 'Tru by Miami West Brickell', 'distance' => 3.10, 'price' => 145,
                'amenities' => ['Free WiFi', 'Gym', 'Bar', 'Parking', 'Pool', 'Spa'],
                'reviews' => [
                    ['user' => 'Yara', 'rating' => 2, 'comment' => 'Too loud at night.', 'date' => '2025-04-11'],
                    ['user' => 'Zed',  'rating' => 1, 'comment' => 'Lost my booking.', 'date' => '2025-04-12'],
                ],
            ],
            [
                'id' => 4, 'name' => 'Miami', 'distance' => 0.90, 'price' => 210,
                'amenities' => ['Free WiFi'],
                'reviews' => [],
            ],
            [
                'id' => 5, 'name' => 'Homewood', 'distance' => 1.75, 'price' => 99,
                'amenities' => ['Kitchen', 'Laundry', 'Free WiFi', 'Parking'],
                'reviews' => [
                    ['user' => 'Amir', 'rating' => 3.5, 'comment' => 'Kitchen was handy.', 'date' => '2025-04-15'],
                    ['user' => 'Bea',  'rating' => 4,   'comment' => 'Good for families.', 'date' => '2025-04-18'],
                    ['user' => 'Cal',  'rating' => 3,   'comment' => 'Average.', 'date' => '2025-04-20'],
                    ['user' => 'Dee',  'rating' => 5,   'comment' => 'Spotless.', 'date' => '2025-04-22'],
                ],
            ],
        ],
    ],
];

$exchange = [
    'base' => 'USD',
    'rates' => [
        'USD' => 1,
        'SGD' => 1.35,
        'EUR' => 0.92,
        'GBP' => 0.79,
        'MYR' => 4.70,
        'JPY' => 149.5,
    ],
];

switch ($path) {
    case '/hotel.json':
        echo json_encode($datasets[$DATASET], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        break;
    case '/exchange.json':
        echo json_encode($exchange, JSON_PRETTY_PRINT);
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Not found', 'try' => ['hotel.json', 'exchange.json']]);
}
