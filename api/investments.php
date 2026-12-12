<?php

/* =========================================
   SHEROCK FINANCIAL 2.0
   Investments API
   React + TypeScript + PHP + MySQL
   Save Smarter. Grow Stronger.
========================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

/* =========================================
   JSON RESPONSE HELPER
========================================= */

function respond($data, $statusCode = 200) {

    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;

}

/* =========================================
   AUTHENTICATION
========================================= */

if (!isset($_SESSION["user_id"])) {

    respond([
        "success" => false,
        "message" => "Please log in to access your investments."
    ], 401);

}

$userId = (int) $_SESSION["user_id"];

$firstName = $_SESSION["first_name"] ?? "Investor";

/* =========================================
   CSRF SECURITY TOKEN
========================================= */

if (empty($_SESSION["investments_csrf"])) {

    $_SESSION["investments_csrf"] =
        bin2hex(random_bytes(32));

}

$csrfToken = $_SESSION["investments_csrf"];

/* =========================================
   MATURITY DATE CALCULATION
========================================= */

function calculateMaturityDate($startDate, $months) {

    $start = new DateTimeImmutable($startDate);

    $day = (int) $start->format("d");

    $firstDay = $start->modify("first day of this month");

    $target = $firstDay->modify(
        "+" . (int) $months . " months"
    );

    $lastDay = (int) $target->format("t");

    $targetDay = min($day, $lastDay);

    return $target->setDate(

        (int) $target->format("Y"),

        (int) $target->format("m"),

        $targetDay

    )->format("Y-m-d");

}

/* =========================================
   MATURITY STATUS
========================================= */

function getMaturityStatus($maturityDate) {

    if (empty($maturityDate)) {

        return "Flexible Term";

    }

    $today = new DateTimeImmutable("today");

    $maturity = new DateTimeImmutable($maturityDate);

    if ($maturity <= $today) {

        return "Matured";

    }

    $days = (int) $today->diff($maturity)->days;

    if ($days <= 30) {

        return "Maturing Soon";

    }

    return "Active";

}

/* =========================================
   LOAD AVAILABLE INVESTMENT PRODUCTS
========================================= */

function loadProducts($conn) {

    $result = $conn->query(

        "SELECT product_id,
                product_name,
                product_type,
                interest_rate,
                term_months,
                minimum_deposit
         FROM products
         WHERE is_active = 1
         ORDER BY product_name ASC"

    );

    $products = $result->fetch_all(MYSQLI_ASSOC);

    foreach ($products as &$product) {

        $product["product_id"] =
            (int) $product["product_id"];

        $product["interest_rate"] =
            (float) $product["interest_rate"];

        $product["minimum_deposit"] =
            (float) $product["minimum_deposit"];

        $product["term_months"] =
            $product["term_months"] === null
                ? null
                : (int) $product["term_months"];

    }

    unset($product);

    return $products;

}

/* =========================================
   LOAD USER INVESTMENTS
========================================= */

function loadInvestments($conn, $userId) {

    $stmt = $conn->prepare(

        "SELECT i.investment_id,
                i.product_id,
                i.deposit_amount,
                i.interest_rate,
                i.start_date,
                i.maturity_date,
                i.status,
                i.created_at,
                p.product_name,
                p.product_type
         FROM investments AS i
         INNER JOIN products AS p
         ON i.product_id = p.product_id
         WHERE i.user_id = ?
         ORDER BY i.created_at DESC,
                  i.investment_id DESC"

    );

    $stmt->bind_param("i", $userId);

    $stmt->execute();

    $investments = $stmt
        ->get_result()
        ->fetch_all(MYSQLI_ASSOC);

    $stmt->close();

    /* =====================================
       CALCULATE INVESTMENT DETAILS
    ===================================== */

    foreach ($investments as &$investment) {

        $investment["investment_id"] =
            (int) $investment["investment_id"];

        $investment["product_id"] =
            (int) $investment["product_id"];

        $investment["deposit_amount"] =
            (float) $investment["deposit_amount"];

        $investment["interest_rate"] =
            (float) $investment["interest_rate"];

        $deposit = $investment["deposit_amount"];

        $rate = $investment["interest_rate"];

        $recordStatus = $investment["status"];

        $maturityDate = $investment["maturity_date"];

        $maturityStatus = getMaturityStatus(
            $maturityDate
        );

        $investment["maturityStatus"] =
            $maturityStatus;

        $investment["displayStatus"] =
            $recordStatus === "Active"
                ? $maturityStatus
                : $recordStatus;

        $investment["estimatedTotal"] = null;

        $investment["estimatedInterest"] = null;

        $investment["progress"] = null;

        $investment["remainingDays"] = null;

        /* =================================
           ACTIVE FIXED-TERM INVESTMENTS
        ================================= */

        if (
            $recordStatus === "Active" &&
            !empty($maturityDate)
        ) {

            $start = new DateTimeImmutable(
                $investment["start_date"]
            );

            $maturity = new DateTimeImmutable(
                $maturityDate
            );

            $today = new DateTimeImmutable("today");

            $termDays = max(

                1,

                (int) $start->diff($maturity)->days

            );

            $elapsedDays = $today < $start

                ? 0

                : (int) $start->diff($today)->days;

            $progress = min(

                100,

                max(
                    0,
                    ($elapsedDays / $termDays) * 100
                )

            );

            $remainingDays = $today >= $maturity

                ? 0

                : (int) $today->diff($maturity)->days;

            $termYears = $termDays / 365.2425;

            // Illustrative annual compounding.
            $estimatedTotal = $deposit * pow(

                1 + ($rate / 100),

                $termYears

            );

            $estimatedInterest =
                $estimatedTotal - $deposit;

            $investment["estimatedTotal"] =
                round($estimatedTotal, 2);

            $investment["estimatedInterest"] =
                round($estimatedInterest, 2);

            $investment["progress"] =
                round($progress, 2);

            $investment["remainingDays"] =
                $remainingDays;

        }

    }

    unset($investment);

    return $investments;

}

/* =========================================
   INVESTMENT PORTFOLIO SUMMARY
========================================= */

function calculateSummary($investments) {

    $totalInvested = 0;

    $activeCount = 0;

    $completedCount = 0;

    $cancelledCount = 0;

    $maturingSoonCount = 0;

    $maturedCount = 0;

    $projectedReturns = 0;

    foreach ($investments as $investment) {

        if ($investment["status"] !== "Cancelled") {

            $totalInvested +=
                $investment["deposit_amount"];

        }

        if ($investment["status"] === "Active") {

            $activeCount++;

            if (
                $investment["maturityStatus"] ===
                "Maturing Soon"
            ) {

                $maturingSoonCount++;

            }

            if (
                $investment["maturityStatus"] ===
                "Matured"
            ) {

                $maturedCount++;

            }

            $projectedReturns +=
                $investment["estimatedInterest"] ?? 0;

        }

        if ($investment["status"] === "Completed") {

            $completedCount++;

        }

        if ($investment["status"] === "Cancelled") {

            $cancelledCount++;

        }

    }

    return [

        "totalInvestments" => count($investments),

        "totalInvested" => round($totalInvested, 2),

        "activeCount" => $activeCount,

        "completedCount" => $completedCount,

        "cancelledCount" => $cancelledCount,

        "maturingSoonCount" => $maturingSoonCount,

        "maturedCount" => $maturedCount,

        "projectedReturns" => round(
            $projectedReturns,
            2
        )

    ];

}

/* =========================================
   RETURN COMPLETE PORTFOLIO DATA
========================================= */

function returnPortfolio(
    $conn,
    $userId,
    $firstName,
    $csrfToken,
    $message = ""
) {

    $products = loadProducts($conn);

    $investments = loadInvestments(
        $conn,
        $userId
    );

    respond([

        "success" => true,

        "message" => $message,

        "firstName" => $firstName,

        "csrfToken" => $csrfToken,

        "products" => $products,

        "investments" => $investments,

        "summary" => calculateSummary($investments)

    ]);

}

/* =========================================
   VERIFY INVESTMENT OWNERSHIP
========================================= */

function verifyInvestment(
    $conn,
    $investmentId,
    $userId
) {

    $stmt = $conn->prepare(

        "SELECT investment_id
         FROM investments
         WHERE investment_id = ?
         AND user_id = ?
         LIMIT 1"

    );

    $stmt->bind_param(
        "ii",
        $investmentId,
        $userId
    );

    $stmt->execute();

    $investment = $stmt
        ->get_result()
        ->fetch_assoc();

    $stmt->close();

    if (!$investment) {

        respond([

            "success" => false,

            "message" => "Investment not found."

        ], 404);

    }

}

/* =========================================
   PROCESS API REQUEST
========================================= */

try {

    require_once __DIR__ . "/../includes/db.php";

    $method = $_SERVER["REQUEST_METHOD"];

    /* =====================================
       GET — RETRIEVE PORTFOLIO
    ===================================== */

    if ($method === "GET") {

        returnPortfolio(

            $conn,

            $userId,

            $firstName,

            $csrfToken

        );

    }

    /* =====================================
       ALLOW POST REQUESTS ONLY
    ===================================== */

    if ($method !== "POST") {

        header("Allow: GET, POST");

        respond([

            "success" => false,

            "message" => "Method not allowed."

        ], 405);

    }

    /* =====================================
       READ JSON REQUEST
    ===================================== */

    $data = json_decode(

        file_get_contents("php://input"),

        true

    );

    if (!is_array($data)) {

        respond([

            "success" => false,

            "message" => "Invalid JSON request."

        ], 400);

    }

    /* =====================================
       VALIDATE CSRF TOKEN
    ===================================== */

    $token = $data["csrf_token"] ?? "";

    if (
        !is_string($token) ||
        !hash_equals($csrfToken, $token)
    ) {

        respond([

            "success" => false,

            "message" =>
                "Your session could not be verified. Please refresh the page."

        ], 403);

    }

    $action = $data["action"] ?? "";

    /* =====================================
       CREATE — ADD INVESTMENT
    ===================================== */

    if ($action === "add") {

        $productId = filter_var(

            $data["product_id"] ?? null,

            FILTER_VALIDATE_INT

        );

        $deposit = filter_var(

            $data["deposit_amount"] ?? null,

            FILTER_VALIDATE_FLOAT

        );

        $startDate = $data["start_date"] ?? "";

        $date = null;

        if (
            is_string($startDate) &&
            preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDate)
        ) {

            $date = DateTimeImmutable::createFromFormat(

                "!Y-m-d",

                $startDate

            );

        }

        $validDate = $date &&
            $date->format("Y-m-d") === $startDate &&
            $startDate >= "1000-01-01" &&
            $startDate <= "9999-12-31";

        if (

            !$productId ||

            $productId < 1 ||

            $deposit === false ||

            !is_finite((float) $deposit) ||

            $deposit < 0.01 ||

            $deposit > 9999999999.99 ||

            !$validDate

        ) {

            respond([

                "success" => false,

                "message" =>
                    "Please enter valid investment details."

            ], 422);

        }

        $deposit = round((float) $deposit, 2);

        /* =================================
           VERIFY SELECTED PRODUCT
        ================================= */

        $stmt = $conn->prepare(

            "SELECT interest_rate,
                    term_months,
                    minimum_deposit
             FROM products
             WHERE product_id = ?
             AND is_active = 1"

        );

        $stmt->bind_param("i", $productId);

        $stmt->execute();

        $product = $stmt
            ->get_result()
            ->fetch_assoc();

        $stmt->close();

        if (!$product) {

            respond([

                "success" => false,

                "message" =>
                    "The selected product is not available."

            ], 422);

        }

        /* =================================
           VALIDATE MINIMUM DEPOSIT
        ================================= */

        if (
            $deposit <
            (float) $product["minimum_deposit"]
        ) {

            respond([

                "success" => false,

                "message" =>
                    "Your deposit is below the product minimum of $" .
                    number_format(
                        (float) $product["minimum_deposit"],
                        2
                    ) . "."

            ], 422);

        }

        $rate = (float) $product["interest_rate"];

        $months = $product["term_months"] === null

            ? null

            : (int) $product["term_months"];

        if ($months !== null && $months < 1) {

            respond([

                "success" => false,

                "message" =>
                    "This product has an invalid investment term."

            ], 422);

        }

        $maturityDate = $months === null

            ? null

            : calculateMaturityDate(
                $startDate,
                $months
            );

        if (
            $maturityDate !== null &&
            (
                strlen($maturityDate) !== 10 ||
                $maturityDate > "9999-12-31"
            )
        ) {

            respond([

                "success" => false,

                "message" => "Invalid maturity date."

            ], 422);

        }

        $status = "Active";

        /* =================================
           SAVE INVESTMENT
        ================================= */

        $stmt = $conn->prepare(

            "INSERT INTO investments
             (
                 user_id,
                 product_id,
                 deposit_amount,
                 interest_rate,
                 start_date,
                 maturity_date,
                 status
             )
             VALUES (?, ?, ?, ?, ?, ?, ?)"

        );

        $stmt->bind_param(

            "iiddsss",

            $userId,

            $productId,

            $deposit,

            $rate,

            $startDate,

            $maturityDate,

            $status

        );

        $stmt->execute();

        $stmt->close();

        returnPortfolio(

            $conn,

            $userId,

            $firstName,

            $csrfToken,

            "Your investment was added successfully."

        );

    }

    /* =====================================
       UPDATE — INVESTMENT STATUS
    ===================================== */

    elseif ($action === "update") {

        $investmentId = filter_var(

            $data["investment_id"] ?? null,

            FILTER_VALIDATE_INT

        );

        $status = $data["status"] ?? "";

        if (

            !$investmentId ||

            $investmentId < 1 ||

            !in_array(

                $status,

                [
                    "Active",
                    "Completed",
                    "Cancelled"
                ],

                true

            )

        ) {

            respond([

                "success" => false,

                "message" =>
                    "Please select a valid investment status."

            ], 422);

        }

        verifyInvestment(

            $conn,

            $investmentId,

            $userId

        );

        $stmt = $conn->prepare(

            "UPDATE investments
             SET status = ?
             WHERE investment_id = ?
             AND user_id = ?"

        );

        $stmt->bind_param(

            "sii",

            $status,

            $investmentId,

            $userId

        );

        $stmt->execute();

        $stmt->close();

        returnPortfolio(

            $conn,

            $userId,

            $firstName,

            $csrfToken,

            "Your investment status was updated."

        );

    }

    /* =====================================
       DELETE — REMOVE INVESTMENT
    ===================================== */

    elseif ($action === "delete") {

        $investmentId = filter_var(

            $data["investment_id"] ?? null,

            FILTER_VALIDATE_INT

        );

        if (!$investmentId || $investmentId < 1) {

            respond([

                "success" => false,

                "message" =>
                    "Invalid investment selected."

            ], 422);

        }

        verifyInvestment(

            $conn,

            $investmentId,

            $userId

        );

        $stmt = $conn->prepare(

            "DELETE FROM investments
             WHERE investment_id = ?
             AND user_id = ?"

        );

        $stmt->bind_param(

            "ii",

            $investmentId,

            $userId

        );

        $stmt->execute();

        $stmt->close();

        returnPortfolio(

            $conn,

            $userId,

            $firstName,

            $csrfToken,

            "Your investment was deleted successfully."

        );

    }

    /* =====================================
       INVALID ACTION
    ===================================== */

    else {

        respond([

            "success" => false,

            "message" => "Invalid investment action."

        ], 400);

    }

} catch (Throwable $exception) {

    error_log($exception->getMessage());

    respond([

        "success" => false,

        "message" =>
            "Unable to process your investment request."

    ], 500);

}