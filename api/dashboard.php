<?php

/* =========================================
   SHEROCK FINANCIAL 2.0
   Financial Dashboard API
   Save Smarter. Grow Stronger.
========================================= */

// Start the existing PHP session.
session_start();

// Return JSON data.
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

// Verify user authentication.
if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Authentication required."
    ]);

    exit;

}

// Get the authenticated user.
$user_id = (int) $_SESSION["user_id"];

$first_name = $_SESSION["first_name"] ?? "Member";

try {

    // Import the existing database connection.
    require_once __DIR__ . "/../includes/db.php";

    /* =====================================
       SAVINGS GOALS SUMMARY
    ===================================== */

    $savings_sql = "
        SELECT
            COUNT(*) AS total_goals,

            COALESCE(SUM(saved_amount), 0)
                AS total_savings,

            COALESCE(SUM(target_amount), 0)
                AS total_target,

            COALESCE(SUM(
                CASE
                    WHEN saved_amount < target_amount
                    THEN 1
                    ELSE 0
                END
            ), 0) AS active_goals,

            COALESCE(SUM(
                CASE
                    WHEN saved_amount >= target_amount
                    THEN 1
                    ELSE 0
                END
            ), 0) AS completed_goals

        FROM savings_goals

        WHERE user_id = ?
    ";

    $savings_stmt = $conn->prepare($savings_sql);

    $savings_stmt->bind_param("i", $user_id);

    $savings_stmt->execute();

    $savings = $savings_stmt
        ->get_result()
        ->fetch_assoc();

    $savings_stmt->close();

    /* =====================================
       INVESTMENTS SUMMARY
    ===================================== */

    $investment_sql = "
        SELECT

            COUNT(*) AS total_investments_count,

            COALESCE(SUM(deposit_amount), 0)
                AS total_investments,

            COALESCE(SUM(
                CASE
                    WHEN maturity_date >= start_date
                    THEN deposit_amount
                        * (interest_rate / 100)
                        * (
                            DATEDIFF(
                                maturity_date,
                                start_date
                            ) / 365
                        )
                    ELSE 0
                END
            ), 0) AS projected_returns

        FROM investments

        WHERE user_id = ?
        AND status = 'Active'
    ";

    $investment_stmt = $conn->prepare(
        $investment_sql
    );

    $investment_stmt->bind_param("i", $user_id);

    $investment_stmt->execute();

    $investments = $investment_stmt
        ->get_result()
        ->fetch_assoc();

    $investment_stmt->close();

    /* =====================================
       CALCULATE SAVINGS PROGRESS
    ===================================== */

    $total_savings = (float) $savings["total_savings"];

    $total_target = (float) $savings["total_target"];

    $savings_progress = $total_target > 0
        ? round(($total_savings / $total_target) * 100, 2)
        : 0;

    /* =====================================
       RETURN DASHBOARD DATA
    ===================================== */

    echo json_encode([

        "success" => true,

        "firstName" => $first_name,

        "totalSavings" => $total_savings,

        "totalTarget" => $total_target,

        "totalGoals" => (int) $savings["total_goals"],

        "activeGoals" => (int) $savings["active_goals"],

        "completedGoals" =>
            (int) $savings["completed_goals"],

        "savingsProgress" => $savings_progress,

        "totalInvestments" =>
            (float) $investments["total_investments"],

        "investmentCount" =>
            (int) $investments["total_investments_count"],

        "projectedReturns" =>
            round(
                (float) $investments["projected_returns"],
                2
            )

    ]);

    $conn->close();

} catch (Throwable $error) {

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([

        "success" => false,

        "message" => "Unable to load dashboard data."

    ]);

}