
<?php

/* =========================================
   SHEROCK FINANCIAL 2.0
   Savings Goals API
========================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

/* =========================================
   JSON RESPONSE HELPER
========================================= */

function respond($data, $status = 200) {

    http_response_code($status);

    echo json_encode($data);

    exit;

}

/* =========================================
   LOGIN PROTECTION
========================================= */

if (!isset($_SESSION["user_id"])) {

    respond([
        "success" => false,
        "message" => "Please log in to continue."
    ], 401);

}

$user_id = (int) $_SESSION["user_id"];

/* =========================================
   CSRF PROTECTION
========================================= */

if (empty($_SESSION["csrf_token"])) {

    $_SESSION["csrf_token"] = bin2hex(random_bytes(32));

}

$csrf_token = $_SESSION["csrf_token"];

/* =========================================
   VALIDATION HELPERS
========================================= */

function validAmount($value, $minimum = 0) {

    if (!is_string($value) &&
        !is_int($value) &&
        !is_float($value)) {

        return false;

    }

    if (!preg_match('/^\d+(\.\d{1,2})?$/', (string) $value)) {

        return false;

    }

    $amount = filter_var(
        $value,
        FILTER_VALIDATE_FLOAT
    );

    if ($amount === false ||
        !is_finite($amount) ||
        $amount < $minimum ||
        $amount > 9999999999.99) {

        return false;

    }

    return $amount;

}

function validDate($value) {

    if ($value === null || $value === "") {

        return true;

    }

    if (!is_string($value)) {

        return false;

    }

    $date = DateTimeImmutable::createFromFormat(
        "!Y-m-d",
        $value
    );

    return $date &&
        $date->format("Y-m-d") === $value;

}

/* =========================================
   DATABASE AND REQUEST PROCESSING
========================================= */

try {

    mysqli_report(
        MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT
    );

    require_once __DIR__ . "/../includes/db.php";

    $method = $_SERVER["REQUEST_METHOD"];

    $message = "";

    /* =====================================
       CREATE, UPDATE, DELETE, CONTRIBUTE
    ===================================== */

    if ($method === "POST") {

        $data = json_decode(
            file_get_contents("php://input"),
            true
        );

        if (!is_array($data)) {

            respond([
                "success" => false,
                "message" => "Invalid request data."
            ], 400);

        }

        $token = $data["csrf_token"] ?? "";

        if (!is_string($token) ||
            !hash_equals($csrf_token, $token)) {

            respond([
                "success" => false,
                "message" => "Invalid security token."
            ], 403);

        }

        $action = $data["action"] ?? "";

        $goal_id = filter_var(
            $data["goal_id"] ?? null,
            FILTER_VALIDATE_INT
        );

        /* =================================
           CREATE AND UPDATE SAVINGS GOALS
        ================================= */

        if ($action === "create" ||
            $action === "update") {

            $goal_name = is_string($data["goal_name"] ?? null)
                ? trim($data["goal_name"])
                : "";

            $target_amount = validAmount(
                $data["target_amount"] ?? null,
                0.01
            );

            $saved_amount = validAmount(
                $data["saved_amount"] ?? 0
            );

            $target_date = $data["target_date"] ?? null;

            if ($goal_name === "" ||
                strlen($goal_name) > 100) {

                respond([
                    "success" => false,
                    "message" => "Enter a goal name of up to 100 characters."
                ], 422);

            }

            if ($target_amount === false) {

                respond([
                    "success" => false,
                    "message" => "Enter a valid target amount."
                ], 422);

            }

            if ($saved_amount === false) {

                respond([
                    "success" => false,
                    "message" => "Enter a valid saved amount."
                ], 422);

            }

            if (!validDate($target_date)) {

                respond([
                    "success" => false,
                    "message" => "Enter a valid target date."
                ], 422);

            }

            $target_date = $target_date ?: null;

            /* =============================
               CREATE SAVINGS GOAL
            ============================= */

            if ($action === "create") {

                $stmt = $conn->prepare(
                    "INSERT INTO savings_goals
                     (
                         user_id,
                         goal_name,
                         target_amount,
                         saved_amount,
                         target_date
                     )
                     VALUES (?, ?, ?, ?, ?)"
                );

                $stmt->bind_param(
                    "isdds",
                    $user_id,
                    $goal_name,
                    $target_amount,
                    $saved_amount,
                    $target_date
                );

                $stmt->execute();
                $stmt->close();

                $message = "Your savings goal has been created!";

            } else {

                /* =========================
                   UPDATE SAVINGS GOAL
                ========================= */

                if (!$goal_id || $goal_id <= 0) {

                    respond([
                        "success" => false,
                        "message" => "Invalid savings goal."
                    ], 422);

                }

                // Verify ownership before updating.
                $stmt = $conn->prepare(
                    "SELECT goal_id
                     FROM savings_goals
                     WHERE goal_id = ?
                     AND user_id = ?"
                );

                $stmt->bind_param(
                    "ii",
                    $goal_id,
                    $user_id
                );

                $stmt->execute();

                $exists = $stmt->get_result()->num_rows > 0;

                $stmt->close();

                if (!$exists) {

                    respond([
                        "success" => false,
                        "message" => "Savings goal not found."
                    ], 404);

                }

                $stmt = $conn->prepare(
                    "UPDATE savings_goals
                     SET goal_name = ?,
                         target_amount = ?,
                         saved_amount = ?,
                         target_date = ?
                     WHERE goal_id = ?
                     AND user_id = ?"
                );

                $stmt->bind_param(
                    "sddsii",
                    $goal_name,
                    $target_amount,
                    $saved_amount,
                    $target_date,
                    $goal_id,
                    $user_id
                );

                $stmt->execute();
                $stmt->close();

                $message = "Your savings goal has been updated!";

            }

        } elseif ($action === "contribute") {

            /* =============================
               ADD SAVINGS CONTRIBUTION
            ============================= */

            $amount = validAmount(
                $data["contribution"] ?? null,
                0.01
            );

            if (!$goal_id ||
                $goal_id <= 0 ||
                $amount === false) {

                respond([
                    "success" => false,
                    "message" => "Enter a valid contribution amount."
                ], 422);

            }

            $stmt = $conn->prepare(
                "UPDATE savings_goals
                 SET saved_amount = saved_amount + ?
                 WHERE goal_id = ?
                 AND user_id = ?
                 AND saved_amount + ? <= 9999999999.99"
            );

            $stmt->bind_param(
                "diid",
                $amount,
                $goal_id,
                $user_id,
                $amount
            );

            $stmt->execute();

            $updated = $stmt->affected_rows;

            $stmt->close();

            if ($updated <= 0) {

                respond([
                    "success" => false,
                    "message" => "Contribution could not be added."
                ], 422);

            }

            $message = "Your savings contribution has been added!";

        } elseif ($action === "delete") {

            /* =============================
               DELETE SAVINGS GOAL
            ============================= */

            if (!$goal_id || $goal_id <= 0) {

                respond([
                    "success" => false,
                    "message" => "Invalid savings goal."
                ], 422);

            }

            $stmt = $conn->prepare(
                "DELETE FROM savings_goals
                 WHERE goal_id = ?
                 AND user_id = ?"
            );

            $stmt->bind_param(
                "ii",
                $goal_id,
                $user_id
            );

            $stmt->execute();

            $deleted = $stmt->affected_rows;

            $stmt->close();

            if ($deleted <= 0) {

                respond([
                    "success" => false,
                    "message" => "Savings goal not found."
                ], 404);

            }

            $message = "Your savings goal has been deleted.";

        } else {

            respond([
                "success" => false,
                "message" => "Invalid action."
            ], 400);

        }

    } elseif ($method !== "GET") {

        header("Allow: GET, POST");

        respond([
            "success" => false,
            "message" => "Method not allowed."
        ], 405);

    }

    /* =====================================
       LOAD SAVINGS GOALS
    ===================================== */

    $stmt = $conn->prepare(
        "SELECT
            goal_id,
            user_id,
            goal_name,
            target_amount,
            saved_amount,
            target_date,
            created_at
         FROM savings_goals
         WHERE user_id = ?
         ORDER BY created_at DESC, goal_id DESC"
    );

    $stmt->bind_param("i", $user_id);

    $stmt->execute();

    $result = $stmt->get_result();

    $goals = [];

    $total_target = 0;
    $total_saved = 0;
    $completed_goals = 0;

    /* =====================================
       FORMAT GOALS AND CALCULATE SUMMARY
    ===================================== */

    while ($goal = $result->fetch_assoc()) {

        $goal["goal_id"] = (int) $goal["goal_id"];

        $goal["user_id"] = (int) $goal["user_id"];

        $goal["target_amount"] =
            (float) $goal["target_amount"];

        $goal["saved_amount"] =
            (float) $goal["saved_amount"];

        $total_target += $goal["target_amount"];

        $total_saved += $goal["saved_amount"];

        if ($goal["target_amount"] > 0 &&
            $goal["saved_amount"] >= $goal["target_amount"]) {

            $completed_goals++;

        }

        $goals[] = $goal;

    }

    $stmt->close();

    $total_goals = count($goals);

    $active_goals = $total_goals - $completed_goals;

    $progress = $total_target > 0
        ? min(100, ($total_saved / $total_target) * 100)
        : 0;

    /* =====================================
       RETURN JSON RESPONSE
    ===================================== */

    respond([

        "success" => true,

        "message" => $message,

        "firstName" => $_SESSION["first_name"] ?? "Member",

        "csrfToken" => $csrf_token,

        "goals" => $goals,

        "summary" => [

            "totalGoals" => $total_goals,

            "activeGoals" => $active_goals,

            "completedGoals" => $completed_goals,

            "totalTarget" => round($total_target, 2),

            "totalSaved" => round($total_saved, 2),

            "progress" => round($progress, 2)

        ]

    ]);

} catch (Throwable $error) {

    error_log($error->getMessage());

    respond([

        "success" => false,

        "message" => "Unable to process savings goals. Please try again."

    ], 500);

}
