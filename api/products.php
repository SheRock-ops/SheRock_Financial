<?php

/* ========================================
   SHEROCK FINANCIAL
   Financial Products API
   Discover. Compare. Grow.
======================================== */

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store, no-cache, must-revalidate");

session_start();

/* ========================================
   JSON Response Helper
======================================== */

function products_response($data, $statusCode = 200) {

    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE |
        JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}

/* ========================================
   Request Method Validation
======================================== */

if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    header("Allow: GET");

    products_response([
        "success" => false,
        "message" => "Request method not allowed."
    ], 405);
}

/* ========================================
   Database Connection and Product Retrieval
======================================== */

try {

    require_once __DIR__ . "/../includes/db.php";

    $stmt = $conn->prepare(
        "SELECT
            product_id,
            product_name,
            product_type,
            description,
            interest_rate,
            term_months,
            minimum_deposit,
            payout_frequency
         FROM products
         WHERE is_active = 1
         ORDER BY interest_rate DESC,
                  product_name ASC"
    );

    $stmt->execute();

    $result = $stmt->get_result();

    $products = [];

    $categories = [];

    /* ========================================
       Format Product Records
    ======================================== */

    while ($row = $result->fetch_assoc()) {

        $product = [

            "product_id" =>
                (int) $row["product_id"],

            "product_name" =>
                $row["product_name"],

            "product_type" =>
                $row["product_type"],

            "description" =>
                $row["description"]
                ?: "Explore this investment opportunity.",

            "interest_rate" =>
                (float) $row["interest_rate"],

            "term_months" =>
                $row["term_months"] !== null
                    ? (int) $row["term_months"]
                    : null,

            "minimum_deposit" =>
                (float) $row["minimum_deposit"],

            "payout_frequency" =>
                $row["payout_frequency"]
                ?: "At maturity"

        ];

        $products[] = $product;

        /* ========================================
           Collect Product Categories
        ======================================== */

        if (!in_array(
            $product["product_type"],
            $categories,
            true
        )) {

            $categories[] = $product["product_type"];
        }
    }

    $stmt->close();

    sort($categories);

    /* ========================================
       Calculate Product Summary
    ======================================== */

    $totalProducts = count($products);

    $highestRate = $totalProducts > 0
        ? max(array_column($products, "interest_rate"))
        : null;

    $lowestDeposit = $totalProducts > 0
        ? min(array_column($products, "minimum_deposit"))
        : null;

    $flexibleProducts = count(
        array_filter(
            $products,
            function ($product) {

                return $product["term_months"] === null;
            }
        )
    );

    /* ========================================
       Successful API Response
    ======================================== */

    products_response([

        "success" => true,

        "message" => "",

        "products" => $products,

        "categories" => $categories,

        "summary" => [

            "totalProducts" => $totalProducts,

            "totalCategories" => count($categories),

            "highestRate" => $highestRate,

            "lowestDeposit" => $lowestDeposit,

            "flexibleProducts" => $flexibleProducts

        ]

    ]);

} catch (Throwable $exception) {

    /* ========================================
       Database and Server Error Handling
    ======================================== */

    error_log(
        "SheRock Financial Products API: " .
        $exception->getMessage()
    );

    products_response([

        "success" => false,

        "message" =>
            "Investment products are temporarily unavailable."

    ], 500);
}