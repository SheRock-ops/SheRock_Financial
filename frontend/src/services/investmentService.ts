/* =========================================
   SHEROCK FINANCIAL 2.0
   Investment API Service
   React + TypeScript + PHP + MySQL
   Save Smarter. Grow Stronger.
========================================= */

// Import investment models.
import type {
    InvestmentForm,
    InvestmentStatus,
    InvestmentResponse
} from '../models/Investment';

// Investments PHP API endpoint.
const API_URL = '/api/investments.php';

/* =========================================
   API REQUEST TYPES
========================================= */

type InvestmentRequest =
    | (InvestmentForm & {
        action: 'add';
        csrf_token: string;
    })
    | {
        action: 'update';
        investment_id: number;
        status: InvestmentStatus;
        csrf_token: string;
    }
    | {
        action: 'delete';
        investment_id: number;
        csrf_token: string;
    };

/* =========================================
   SHARED API RESPONSE HANDLER
========================================= */

async function handleResponse(
    response: Response
): Promise<InvestmentResponse> {

    let data: InvestmentResponse;

    try {

        data = await response.json();

    } catch {

        throw new Error(
            'Invalid response from the investments server.'
        );

    }

    if (!response.ok || !data.success) {

        throw new Error(
            data.message ||
            'Unable to complete the investment request.'
        );

    }

    return data;

}

/* =========================================
   READ — RETRIEVE INVESTMENT PORTFOLIO
========================================= */

export async function getInvestments(
    signal?: AbortSignal
): Promise<InvestmentResponse> {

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

async function sendInvestmentRequest(
    request: InvestmentRequest
): Promise<InvestmentResponse> {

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
   CREATE — ADD NEW INVESTMENT
========================================= */

export async function addInvestment(
    investment: InvestmentForm,
    csrfToken: string
): Promise<InvestmentResponse> {

    return sendInvestmentRequest({

        ...investment,

        action: 'add',

        csrf_token: csrfToken

    });

}

/* =========================================
   UPDATE — INVESTMENT STATUS
========================================= */

export async function updateInvestmentStatus(
    investmentId: number,
    status: InvestmentStatus,
    csrfToken: string
): Promise<InvestmentResponse> {

    return sendInvestmentRequest({

        action: 'update',

        investment_id: investmentId,

        status,

        csrf_token: csrfToken

    });

}

/* =========================================
   DELETE — REMOVE INVESTMENT
========================================= */

export async function deleteInvestment(
    investmentId: number,
    csrfToken: string
): Promise<InvestmentResponse> {

    return sendInvestmentRequest({

        action: 'delete',

        investment_id: investmentId,

        csrf_token: csrfToken

    });

}
