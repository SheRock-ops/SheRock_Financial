/* =========================================
   SHEROCK FINANCIAL 2.0
   Savings Goals API Service
   React + TypeScript + PHP + MySQL
========================================= */

// Import savings goal models.
import type {
    SavingsGoalForm,
    SavingsGoalResponse
} from '../models/SavingsGoal';

// Savings Goals PHP API endpoint.
const API_URL = '/api/savings_goals.php';

/* =========================================
   API REQUEST TYPES
========================================= */

type SavingsGoalRequest =
    | (SavingsGoalForm & {
        action: 'create';
        csrf_token: string;
    })
    | (SavingsGoalForm & {
        action: 'update';
        goal_id: number;
        csrf_token: string;
    })
    | {
        action: 'delete';
        goal_id: number;
        csrf_token: string;
    }
    | {
        action: 'contribute';
        goal_id: number;
        contribution: number;
        csrf_token: string;
    };

/* =========================================
   SHARED API RESPONSE HANDLER
========================================= */

async function handleResponse(
    response: Response
): Promise<SavingsGoalResponse> {

    let data: SavingsGoalResponse;

    try {

        data = await response.json();

    } catch {

        throw new Error(
            'Invalid response from the savings goals server.'
        );

    }

    if (!response.ok || !data.success) {

        throw new Error(
            data.message ||
            'Unable to complete the savings goals request.'
        );

    }

    return data;

}

/* =========================================
   READ — RETRIEVE SAVINGS GOALS
========================================= */

export async function getSavingsGoals(
    signal?: AbortSignal
): Promise<SavingsGoalResponse> {

    const response = await fetch(API_URL, {

        method: 'GET',

        credentials: 'include',

        headers: {
            Accept: 'application/json'
        },

        signal

    });

    return handleResponse(response);

}

/* =========================================
   SHARED POST REQUEST
========================================= */

async function sendSavingsRequest(
    request: SavingsGoalRequest
): Promise<SavingsGoalResponse> {

    const response = await fetch(API_URL, {

        method: 'POST',

        credentials: 'include',

        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
        },

        body: JSON.stringify(request)

    });

    return handleResponse(response);

}

/* =========================================
   CREATE — NEW SAVINGS GOAL
========================================= */

export async function createSavingsGoal(
    goal: SavingsGoalForm,
    csrfToken: string
): Promise<SavingsGoalResponse> {

    return sendSavingsRequest({

        ...goal,

        action: 'create',

        csrf_token: csrfToken

    });

}

/* =========================================
   UPDATE — EXISTING SAVINGS GOAL
========================================= */

export async function updateSavingsGoal(
    goalId: number,
    goal: SavingsGoalForm,
    csrfToken: string
): Promise<SavingsGoalResponse> {

    return sendSavingsRequest({

        ...goal,

        action: 'update',

        goal_id: goalId,

        csrf_token: csrfToken

    });

}

/* =========================================
   DELETE — REMOVE SAVINGS GOAL
========================================= */

export async function deleteSavingsGoal(
    goalId: number,
    csrfToken: string
): Promise<SavingsGoalResponse> {

    return sendSavingsRequest({

        action: 'delete',

        goal_id: goalId,

        csrf_token: csrfToken

    });

}

/* =========================================
   CONTRIBUTE — ADD SAVINGS AMOUNT
========================================= */

export async function contributeToSavingsGoal(
    goalId: number,
    amount: number,
    csrfToken: string
): Promise<SavingsGoalResponse> {

    return sendSavingsRequest({

        action: 'contribute',

        goal_id: goalId,

        contribution: amount,

        csrf_token: csrfToken

    });

}