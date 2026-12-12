/* =========================================
   SHEROCK FINANCIAL 2.0
   Savings Goals Management Page
   React + TypeScript + PHP + MySQL
========================================= */

// Import React hooks and form event type.
import { useEffect, useState, useRef } from 'react';
import type { FormEvent } from 'react';

// Import savings goal models.
import type {
    SavingsGoal,
    SavingsGoalForm,
    SavingsGoalResponse
} from '../models/SavingsGoal';

// Import savings goal API services.
import {
    getSavingsGoals,
    createSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    contributeToSavingsGoal
} from '../services/savingsGoalService';

// Import page styles.
import './SavingsGoals.css';

/* =========================================
   FORM TYPES
========================================= */

type FormMode = 'create' | 'edit' | 'contribute' | null;

const EMPTY_FORM: SavingsGoalForm = {
    goal_name: '',
    target_amount: 0,
    saved_amount: 0,
    target_date: null
};

/* =========================================
   SAVINGS GOALS COMPONENT
========================================= */

function SavingsGoals() {

    // Store savings data.
    const [data, setData] =
        useState<SavingsGoalResponse | null>(null);

    // Track loading and submission states.
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Store feedback messages.
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Manage savings goal forms.
    const [formMode, setFormMode] = useState<FormMode>(null);

    const [selectedGoal, setSelectedGoal] =
        useState<SavingsGoal | null>(null);

    const [formData, setFormData] =
        useState<SavingsGoalForm>({ ...EMPTY_FORM });

    // Store contribution amount.
    const [contribution, setContribution] = useState(0);

    // Reference the form for automatic scrolling.
    const formRef = useRef<HTMLElement>(null);

    // Prevent duplicate submissions.
    const submittingRef = useRef(false);

    /* =====================================
       LOAD SAVINGS GOALS
    ===================================== */

    useEffect(() => {

        const controller = new AbortController();

        async function loadSavingsGoals() {

            try {

                const result = await getSavingsGoals(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setData(result);
                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : 'Unable to load savings goals.'
                );

            } finally {

                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }

            }

        }

        loadSavingsGoals();

        return () => controller.abort();

    }, []);

    /* =====================================
       AUTOMATIC FORM SCROLLING
    ===================================== */

    useEffect(() => {

        if (formMode) {

            formRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

        }

    }, [formMode, selectedGoal]);

    /* =====================================
       FORMATTING HELPERS
    ===================================== */

    function formatCurrency(amount: number) {

        return new Intl.NumberFormat('en-CA', {
            style: 'currency',
            currency: 'CAD'
        }).format(Number(amount));

    }

    function formatDate(date: string | null) {

        if (!date) {
            return 'No target date';
        }

        return new Date(
            `${date}T00:00:00`
        ).toLocaleDateString('en-CA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

    }

    function calculateProgress(goal: SavingsGoal) {

        const target = Number(goal.target_amount);
        const saved = Number(goal.saved_amount);

        if (target <= 0) {
            return 0;
        }

        return (saved / target) * 100;

    }

    function clampProgress(progress: number) {

        return Math.min(100, Math.max(0, progress));

    }

    /* =====================================
       CLEAR FEEDBACK MESSAGES
    ===================================== */

    function clearMessages() {

        setErrorMessage('');
        setSuccessMessage('');

    }

    /* =====================================
       OPEN CREATE GOAL FORM
    ===================================== */

    function openCreateForm() {

        clearMessages();

        setSelectedGoal(null);
        setFormData({ ...EMPTY_FORM });
        setContribution(0);
        setFormMode('create');

    }

    /* =====================================
       OPEN EDIT GOAL FORM
    ===================================== */

    function openEditForm(goal: SavingsGoal) {

        clearMessages();

        setSelectedGoal(goal);

        setFormData({

            goal_name: goal.goal_name,

            target_amount: Number(goal.target_amount),

            saved_amount: Number(goal.saved_amount),

            target_date: goal.target_date

        });

        setFormMode('edit');

    }

    /* =====================================
       OPEN CONTRIBUTION FORM
    ===================================== */

    function openContributionForm(goal: SavingsGoal) {

        clearMessages();

        setSelectedGoal(goal);
        setContribution(0);
        setFormMode('contribute');

    }

    /* =====================================
       CLOSE AND RESET FORM
    ===================================== */

    function closeForm() {

        setFormMode(null);
        setSelectedGoal(null);
        setFormData({ ...EMPTY_FORM });
        setContribution(0);

    }

    /* =====================================
       UPDATE FORM FIELD
    ===================================== */

    function updateFormField<K extends keyof SavingsGoalForm>(
        field: K,
        value: SavingsGoalForm[K]
    ) {

        setFormData((previousData) => ({

            ...previousData,

            [field]: value

        }));

    }

    /* =====================================
       VALIDATE SAVINGS GOAL
    ===================================== */

    function validateGoal(): string {

        const maximumAmount = 9999999999.99;

        if (!formData.goal_name.trim()) {

            return 'Please enter a savings goal name.';

        }

        if (
            new TextEncoder().encode(
                formData.goal_name.trim()
            ).length > 100
        ) {

            return 'The goal name must not exceed 100 bytes.';

        }

        if (
            !Number.isFinite(formData.target_amount) ||
            formData.target_amount < 0.01 ||
            formData.target_amount > maximumAmount
        ) {

            return 'Please enter a valid target amount.';

        }

        if (
            !Number.isFinite(formData.saved_amount) ||
            formData.saved_amount < 0 ||
            formData.saved_amount > maximumAmount
        ) {

            return 'Please enter a valid saved amount.';

        }

        return '';

    }

    /* =====================================
       CREATE OR UPDATE SAVINGS GOAL
    ===================================== */

    async function handleSaveGoal(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (submittingRef.current) {
            return;
        }

        clearMessages();

        const validationError = validateGoal();

        if (validationError) {

            setErrorMessage(validationError);
            return;

        }

        if (!data?.csrfToken) {

            setErrorMessage(
                'Your session is unavailable. Please refresh the page.'
            );

            return;

        }

        submittingRef.current = true;
        setIsSubmitting(true);

        try {

            const payload: SavingsGoalForm = {

                ...formData,

                goal_name: formData.goal_name.trim(),

                target_date: formData.target_date || null

            };

            let result: SavingsGoalResponse;

            if (formMode === 'edit' && selectedGoal) {

                result = await updateSavingsGoal(

                    selectedGoal.goal_id,

                    payload,

                    data.csrfToken

                );

            } else if (formMode === 'create') {

                result = await createSavingsGoal(

                    payload,

                    data.csrfToken

                );

            } else {

                throw new Error('Invalid savings goal action.');

            }

            // Update all cards and progress bars.
            setData(result);

            setSuccessMessage(

                result.message ||

                (formMode === 'edit'
                    ? 'Savings goal updated successfully!'
                    : 'Savings goal created successfully!')

            );

            closeForm();

        } catch (error) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to save the savings goal.'

            );

        } finally {

            submittingRef.current = false;
            setIsSubmitting(false);

        }

    }

    /* =====================================
       ADD SAVINGS CONTRIBUTION
    ===================================== */

    async function handleContribution(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (submittingRef.current) {
            return;
        }

        clearMessages();

        if (!selectedGoal || !data?.csrfToken) {

            setErrorMessage(
                'Unable to identify the selected savings goal.'
            );

            return;

        }

        if (
            !Number.isFinite(contribution) ||
            contribution < 0.01 ||
            contribution > 9999999999.99
        ) {

            setErrorMessage(
                'Please enter a valid contribution amount.'
            );

            return;

        }

        if (
            Number(selectedGoal.saved_amount) +
            contribution > 9999999999.99
        ) {

            setErrorMessage(
                'The contribution exceeds the maximum savings amount.'
            );

            return;

        }

        submittingRef.current = true;
        setIsSubmitting(true);

        try {

            const result = await contributeToSavingsGoal(

                selectedGoal.goal_id,

                contribution,

                data.csrfToken

            );

            setData(result);

            setSuccessMessage(

                result.message ||

                `${formatCurrency(contribution)} added successfully!`

            );

            closeForm();

        } catch (error) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to add your contribution.'

            );

        } finally {

            submittingRef.current = false;
            setIsSubmitting(false);

        }

    }

    /* =====================================
       DELETE SAVINGS GOAL
    ===================================== */

    async function handleDeleteGoal(goal: SavingsGoal) {

        if (submittingRef.current) {
            return;
        }

        clearMessages();

        if (!data?.csrfToken) {

            setErrorMessage(
                'Your session is unavailable. Please refresh the page.'
            );

            return;

        }

        const confirmed = window.confirm(

            `Are you sure you want to delete "${goal.goal_name}"?\n\n` +
            'This action permanently removes the savings goal ' +
            'and its recorded savings amount.'

        );

        if (!confirmed) {
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true);

        try {

            const result = await deleteSavingsGoal(

                goal.goal_id,

                data.csrfToken

            );

            setData(result);

            setSuccessMessage(

                result.message ||
                'Savings goal deleted successfully!'

            );

            closeForm();

        } catch (error) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to delete the savings goal.'

            );

        } finally {

            submittingRef.current = false;
            setIsSubmitting(false);

        }

    }

    /* =====================================
       DERIVED SAVINGS DATA
    ===================================== */

    const goals = data?.goals ?? [];
    const summary = data?.summary;

    const canManageGoals =
        Boolean(data?.csrfToken) && !isSubmitting;

    /* =====================================
       PAGE CONTENT
    ===================================== */

    return (

        <main className="savings-page">

            {/* =====================================
                SAVINGS GOALS HERO
            ===================================== */}

            <section className="savings-hero">

                <p className="savings-label">
                    YOUR DREAMS. YOUR FUTURE.
                </p>

                <h1>My Savings Goals</h1>

                <p>
                    Every dollar brings you closer to your dreams.
                    Set meaningful financial milestones and
                    build your future with confidence.
                </p>

            </section>

            {/* =====================================
                LOADING STATE
            ===================================== */}

            {isLoading && (

                <div
                    className="savings-message"
                    role="status"
                >
                    Loading your savings goals...
                </div>

            )}

            {/* Initial loading error */}

            {!formMode && errorMessage && (

                <div
                    className="savings-error"
                    role="alert"
                >
                    {errorMessage}
                </div>

            )}

            {/* =====================================
                SAVINGS DASHBOARD
            ===================================== */}

            {data && summary && (

                <div className="savings-container">

                    {/* =====================================
                        FINANCIAL SUMMARY
                    ===================================== */}

                    <section className="savings-overview">

                        <p className="savings-label">
                            YOUR SAVINGS SNAPSHOT
                        </p>

                        <h2>Your Financial Milestones</h2>

                        <p>
                            Small steps today.
                            Extraordinary possibilities tomorrow.
                        </p>

                        <div className="savings-summary-grid">

                            <article className="savings-stat-card">

                                <h3>Total Saved</h3>

                                <strong>
                                    {formatCurrency(
                                        summary.totalSaved
                                    )}
                                </strong>

                                <p>Your accumulated savings</p>

                            </article>

                            <article className="savings-stat-card">

                                <h3>Total Target</h3>

                                <strong>
                                    {formatCurrency(
                                        summary.totalTarget
                                    )}
                                </strong>

                                <p>Your financial ambitions</p>

                            </article>

                            <article className="savings-stat-card">

                                <h3>Active Goals</h3>

                                <strong>
                                    {summary.activeGoals}
                                </strong>

                                <p>Milestones in progress</p>

                            </article>

                            <article className="savings-stat-card">

                                <h3>Completed Goals</h3>

                                <strong>
                                    {summary.completedGoals}
                                </strong>

                                <p>Milestones achieved</p>

                            </article>

                        </div>

                    </section>

                    {/* =====================================
                        OVERALL SAVINGS PROGRESS
                    ===================================== */}

                    <section className="savings-overall-progress">

                        <p className="savings-label">
                            EVERY DOLLAR COUNTS
                        </p>

                        <h2>Overall Savings Progress</h2>

                        <div className="savings-progress-details">

                            <span>

                                {formatCurrency(summary.totalSaved)}

                                {' of '}

                                {formatCurrency(summary.totalTarget)}

                            </span>

                            <strong>
                                {Number(summary.progress).toFixed(2)}%
                            </strong>

                        </div>

                        <div
                            className="savings-progress-track"
                            role="progressbar"
                            aria-label="Overall savings progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={clampProgress(
                                Number(summary.progress)
                            )}
                        >

                            <div
                                className="savings-progress-fill"
                                style={{
                                    width: `${clampProgress(
                                        Number(summary.progress)
                                    )}%`
                                }}
                            />

                        </div>

                        <p>
                            {summary.completedGoals} of{' '}
                            {summary.totalGoals} savings goals completed.
                        </p>

                    </section>

                    {/* =====================================
                        PERSONAL SAVINGS GOALS
                    ===================================== */}

                    <section className="personal-goals">

                        <div className="goals-section-heading">

                            <div>

                                <p className="savings-label">
                                    TURN DREAMS INTO REALITY
                                </p>

                                <h2>Your Personal Goals</h2>

                            </div>

                            <button
                                type="button"
                                className="savings-button gold"
                                onClick={openCreateForm}
                                disabled={!canManageGoals}
                            >
                                + New Savings Goal
                            </button>

                        </div>

                        {/* Success Message */}

                        {successMessage && (

                            <div
                                className="savings-success"
                                role="status"
                            >
                                {successMessage}
                            </div>

                        )}

                        {/* =====================================
                            CREATE AND EDIT GOAL FORM
                        ===================================== */}

                        {(formMode === 'create' ||
                            formMode === 'edit') && (

                            <section
                                className="savings-form-panel"
                                ref={formRef}
                            >

                                <p className="savings-label">
                                    INVEST IN YOUR FUTURE
                                </p>

                                <h2>

                                    {formMode === 'edit'
                                        ? 'Edit Savings Goal'
                                        : 'Create a New Savings Goal'}

                                </h2>

                                <p>
                                    Define your financial milestone
                                    and start building your future.
                                </p>

                                {errorMessage && (

                                    <div
                                        className="savings-error"
                                        role="alert"
                                    >
                                        {errorMessage}
                                    </div>

                                )}

                                <form onSubmit={handleSaveGoal}>

                                    <fieldset
                                        className="savings-form-fields"
                                        disabled={isSubmitting}
                                    >

                                        <div className="savings-form-group">

                                            <label htmlFor="goalName">
                                                Savings Goal Name
                                            </label>

                                            <input
                                                type="text"
                                                id="goalName"
                                                value={formData.goal_name}
                                                placeholder="e.g. Dream Home"
                                                maxLength={100}
                                                required
                                                onChange={(event) =>
                                                    updateFormField(
                                                        'goal_name',
                                                        event.target.value
                                                    )
                                                }
                                            />

                                        </div>

                                        <div className="savings-form-grid">

                                            <div className="savings-form-group">

                                                <label htmlFor="targetAmount">
                                                    Target Amount (CAD)
                                                </label>

                                                <input
                                                    type="number"
                                                    id="targetAmount"
                                                    min="0.01"
                                                    max="9999999999.99"
                                                    step="0.01"
                                                    required
                                                    value={
                                                        formData.target_amount || ''
                                                    }
                                                    placeholder="5000.00"
                                                    onChange={(event) =>
                                                        updateFormField(
                                                            'target_amount',
                                                            Number(event.target.value)
                                                        )
                                                    }
                                                />

                                            </div>

                                            <div className="savings-form-group">

                                                <label htmlFor="savedAmount">
                                                    Current Savings (CAD)
                                                </label>

                                                <input
                                                    type="number"
                                                    id="savedAmount"
                                                    min="0"
                                                    max="9999999999.99"
                                                    step="0.01"
                                                    value={formData.saved_amount}
                                                    onChange={(event) =>
                                                        updateFormField(
                                                            'saved_amount',
                                                            Number(event.target.value)
                                                        )
                                                    }
                                                />

                                            </div>

                                        </div>

                                        <div className="savings-form-group">

                                            <label htmlFor="targetDate">
                                                Target Date (Optional)
                                            </label>

                                            <input
                                                type="date"
                                                id="targetDate"
                                                value={formData.target_date || ''}
                                                onChange={(event) =>
                                                    updateFormField(
                                                        'target_date',
                                                        event.target.value || null
                                                    )
                                                }
                                            />

                                        </div>

                                        <div className="savings-form-actions">

                                            <button
                                                type="submit"
                                                className="savings-button primary"
                                            >

                                                {isSubmitting
                                                    ? 'Saving...'
                                                    : formMode === 'edit'
                                                        ? 'Save Changes'
                                                        : 'Create Savings Goal'}

                                            </button>

                                            <button
                                                type="button"
                                                className="savings-button secondary"
                                                onClick={() => {
                                                    closeForm();
                                                    clearMessages();
                                                }}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    </fieldset>

                                </form>

                            </section>

                        )}

                        {/* =====================================
                            CONTRIBUTION FORM
                        ===================================== */}

                        {formMode === 'contribute' &&
                            selectedGoal && (

                            <section
                                className="savings-form-panel"
                                ref={formRef}
                            >

                                <p className="savings-label">
                                    SMALL STEPS. BIG DREAMS.
                                </p>

                                <h2>Add a Contribution</h2>

                                <p>
                                    Grow your savings for{' '}
                                    <strong>
                                        {selectedGoal.goal_name}
                                    </strong>.
                                </p>

                                <div className="contribution-summary">

                                    <p>

                                        Current Savings:{' '}

                                        <strong>
                                            {formatCurrency(
                                                selectedGoal.saved_amount
                                            )}
                                        </strong>

                                    </p>

                                    <p>

                                        Target Amount:{' '}

                                        <strong>
                                            {formatCurrency(
                                                selectedGoal.target_amount
                                            )}
                                        </strong>

                                    </p>

                                </div>

                                {errorMessage && (

                                    <div
                                        className="savings-error"
                                        role="alert"
                                    >
                                        {errorMessage}
                                    </div>

                                )}

                                <form onSubmit={handleContribution}>

                                    <fieldset
                                        className="savings-form-fields"
                                        disabled={isSubmitting}
                                    >

                                        <div className="savings-form-group">

                                            <label htmlFor="contributionAmount">
                                                Contribution Amount (CAD)
                                            </label>

                                            <input
                                                type="number"
                                                id="contributionAmount"
                                                min="0.01"
                                                max="9999999999.99"
                                                step="0.01"
                                                required
                                                placeholder="100.00"
                                                value={contribution || ''}
                                                onChange={(event) =>
                                                    setContribution(
                                                        Number(event.target.value)
                                                    )
                                                }
                                            />

                                        </div>

                                        {/* Contribution Preview */}

                                        {contribution > 0 && (

                                            <div className="contribution-preview">

                                                <span>
                                                    New Savings Balance
                                                </span>

                                                <strong>

                                                    {formatCurrency(

                                                        Number(
                                                            selectedGoal.saved_amount
                                                        ) + contribution

                                                    )}

                                                </strong>

                                            </div>

                                        )}

                                        <div className="savings-form-actions">

                                            <button
                                                type="submit"
                                                className="savings-button primary"
                                            >

                                                {isSubmitting
                                                    ? 'Processing...'
                                                    : 'Add Contribution'}

                                            </button>

                                            <button
                                                type="button"
                                                className="savings-button secondary"
                                                onClick={() => {
                                                    closeForm();
                                                    clearMessages();
                                                }}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    </fieldset>

                                </form>

                            </section>

                        )}

                        {/* =====================================
                            EMPTY STATE
                        ===================================== */}

                        {goals.length === 0 && (

                            <div className="savings-empty">

                                <h3>Your journey starts here.</h3>

                                <p>
                                    You have no savings goals yet.
                                    Create your first financial milestone.
                                </p>

                                <button
                                    type="button"
                                    className="savings-button gold"
                                    onClick={openCreateForm}
                                    disabled={!canManageGoals}
                                >
                                    Create My First Goal
                                </button>

                            </div>

                        )}

                        {/* =====================================
                            INDIVIDUAL GOAL CARDS
                        ===================================== */}

                        <div className="personal-goals-grid">

                            {goals.map((goal) => {

                                const progress =
                                    calculateProgress(goal);

                                const isCompleted =

                                    Number(goal.saved_amount) >=
                                    Number(goal.target_amount);

                                return (

                                    <article
                                        className="personal-goal-card"
                                        key={goal.goal_id}
                                    >

                                        <div className="goal-card-header">

                                            <h3>{goal.goal_name}</h3>

                                            <span
                                                className={
                                                    isCompleted
                                                        ? 'goal-status completed'
                                                        : 'goal-status active'
                                                }
                                            >

                                                {isCompleted
                                                    ? 'Completed'
                                                    : 'In Progress'}

                                            </span>

                                        </div>

                                        <p className="goal-target-date">

                                            Target date:{' '}

                                            {formatDate(goal.target_date)}

                                        </p>

                                        <div className="goal-amount">

                                            <strong>

                                                {formatCurrency(
                                                    goal.saved_amount
                                                )}

                                            </strong>

                                            <span>

                                                of{' '}

                                                {formatCurrency(
                                                    goal.target_amount
                                                )}

                                            </span>

                                        </div>

                                        <div
                                            className="savings-progress-track"
                                            role="progressbar"
                                            aria-label={`${goal.goal_name} progress`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={
                                                clampProgress(progress)
                                            }
                                        >

                                            <div
                                                className="savings-progress-fill"
                                                style={{
                                                    width: `${clampProgress(
                                                        progress
                                                    )}%`
                                                }}
                                            />

                                        </div>

                                        <div className="goal-progress-details">

                                            <span>

                                                {progress.toFixed(2)}%
                                                achieved

                                            </span>

                                            <span>

                                                {formatCurrency(

                                                    Math.max(

                                                        0,

                                                        Number(goal.target_amount) -
                                                        Number(goal.saved_amount)

                                                    )

                                                )} remaining

                                            </span>

                                        </div>

                                        {/* =====================================
                                            GOAL ACTION BUTTONS
                                        ===================================== */}

                                        <div className="goal-actions">

                                            <button
                                                type="button"
                                                className="savings-button primary"
                                                onClick={() =>
                                                    openContributionForm(goal)
                                                }
                                                disabled={!canManageGoals}
                                            >
                                                + Contribute
                                            </button>

                                            <button
                                                type="button"
                                                className="savings-button secondary"
                                                onClick={() =>
                                                    openEditForm(goal)
                                                }
                                                disabled={!canManageGoals}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="savings-button danger"
                                                onClick={() =>
                                                    handleDeleteGoal(goal)
                                                }
                                                disabled={!canManageGoals}
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </article>

                                );

                            })}

                        </div>

                    </section>

                    {/* =====================================
                        FINANCIAL DISCLAIMER
                    ===================================== */}

                    <p className="savings-disclaimer">

                        Savings amounts are self-recorded
                        for personal financial planning and
                        do not represent verified bank balances.

                    </p>

                </div>

            )}

        </main>

    );

}

export default SavingsGoals;