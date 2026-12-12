
/* =========================================
   SHEROCK FINANCIAL 2.0
   Authentication Service
========================================= */

import type { AuthSession } from '../models/AuthSession';

// Retrieve the current PHP authentication session.
export async function getSession(): Promise<AuthSession> {

    const response = await fetch('/api/session.php', {

        method: 'GET',
        credentials: 'include',
        cache: 'no-store',

        headers: {
            Accept: 'application/json'
        }

    });

    // Verify that the request was successful.
    if (!response.ok) {

        throw new Error('Unable to retrieve user session.');

    }

    return await response.json();

}
