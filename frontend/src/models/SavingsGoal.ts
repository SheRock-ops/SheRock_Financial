/* =========================================
   SHEROCK FINANCIAL 2.0
   Savings Goal Model
========================================= */

// Represents an individual savings goal.
export interface SavingsGoal {

    goal_id: number;
    user_id: number;
    goal_name: string;
    target_amount: number;
    saved_amount: number;
    target_date: string | null;
    created_at: string;

}

/* =========================================
   SAVINGS GOAL SUMMARY
========================================= */

// Represents the overall savings statistics.
export interface SavingsGoalSummary {

    totalGoals: number;
    activeGoals: number;
    completedGoals: number;
    totalTarget: number;
    totalSaved: number;
    progress: number;

}

/* =========================================
   SAVINGS GOAL FORM
========================================= */

// Represents the data entered in the form.
export interface SavingsGoalForm {

    goal_name: string;
    target_amount: number;
    saved_amount: number;
    target_date: string | null;

}

/* =========================================
   API RESPONSE
========================================= */

// Represents the response from the PHP API.
export interface SavingsGoalResponse {

    success: boolean;
    message?: string;
    firstName?: string;
    csrfToken?: string;
    goals?: SavingsGoal[];
    summary?: SavingsGoalSummary;

}