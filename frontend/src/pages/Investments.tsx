/* =========================================
   SHEROCK FINANCIAL 2.0
   My Investments Page
   React + TypeScript + PHP + MySQL
   Save Smarter. Grow Stronger.
========================================= */

import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

// Import investment models.
import type {
    Investment,
    InvestmentProduct,
    InvestmentSummary,
    InvestmentStatus,
    InvestmentResponse
} from '../models/Investment';

// Import investment API services.
import {
    getInvestments,
    addInvestment,
    updateInvestmentStatus,
    deleteInvestment
} from '../services/investmentService';

// Import page styles.
import './Investments.css';

/* =========================================
   DEFAULT PORTFOLIO SUMMARY
========================================= */

const EMPTY_SUMMARY: InvestmentSummary = {

    totalInvestments: 0,
    totalInvested: 0,
    activeCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    maturingSoonCount: 0,
    maturedCount: 0,
    projectedReturns: 0

};

/* =========================================
   CURRENCY FORMATTER
========================================= */

function formatCurrency(amount: number): string {

    return new Intl.NumberFormat('en-CA', {

        style: 'currency',
        currency: 'CAD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2

    }).format(amount);

}

/* =========================================
   DATE FORMATTER
========================================= */

function formatDate(date: string | null): string {

    if (!date) {

        return 'Flexible Term';

    }

    return new Date(`${date}T00:00:00`)
        .toLocaleDateString('en-CA', {

            year: 'numeric',
            month: 'long',
            day: 'numeric'

        });

}

/* =========================================
   LOCAL TODAY DATE
========================================= */

function getTodayDate(): string {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
        today.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;

}

/* =========================================
   MAIN INVESTMENTS COMPONENT
========================================= */

function Investments() {

    /* =====================================
       PORTFOLIO STATE
    ===================================== */

    const [investments, setInvestments] =
        useState<Investment[]>([]);

    const [products, setProducts] =
        useState<InvestmentProduct[]>([]);

    const [summary, setSummary] =
        useState<InvestmentSummary>(EMPTY_SUMMARY);

    const [csrfToken, setCsrfToken] =
        useState('');

    const [isLoading, setIsLoading] =
        useState(true);

    const [isSaving, setIsSaving] =
        useState(false);

    const [errorMessage, setErrorMessage] =
        useState('');

    const [successMessage, setSuccessMessage] =
        useState('');

    /* =====================================
       ADD INVESTMENT FORM STATE
    ===================================== */

    const [showForm, setShowForm] =
        useState(false);

    const [productId, setProductId] =
        useState('');

    const [depositAmount, setDepositAmount] =
        useState('');

    const [startDate, setStartDate] =
        useState(getTodayDate());

    /* =====================================
       UPDATE STATUS STATE
    ===================================== */

    const [editingInvestment, setEditingInvestment] =
        useState<Investment | null>(null);

    const [selectedStatus, setSelectedStatus] =
        useState<InvestmentStatus>('Active');

    /* =====================================
       DELETE CONFIRMATION STATE
    ===================================== */

    const [deletingInvestment, setDeletingInvestment] =
        useState<Investment | null>(null);

    /* =====================================
       FILTER STATE
    ===================================== */

    const [statusFilter, setStatusFilter] =
        useState<InvestmentStatus | 'All'>('All');

    /* =====================================
       AUTOMATIC FORM SCROLLING
    ===================================== */

    useEffect(() => {

        if (showForm || editingInvestment || deletingInvestment) {

            const panel = document.getElementById(
                'investment-action-panel'
            );

            panel?.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            panel?.focus({ preventScroll: true });

        }

    }, [showForm, editingInvestment, deletingInvestment]);

    /* =====================================
       APPLY API RESPONSE
    ===================================== */

    function applyResponse(data: InvestmentResponse) {

        setInvestments(data.investments ?? []);

        setProducts(data.products ?? []);

        setSummary(data.summary ?? EMPTY_SUMMARY);

        setCsrfToken(data.csrfToken ?? '');

    }

    /* =====================================
       LOAD INVESTMENT PORTFOLIO
    ===================================== */

    useEffect(() => {

        const controller = new AbortController();

        getInvestments(controller.signal)

            .then((data) => {

                if (!controller.signal.aborted) {

                    applyResponse(data);

                }

            })

            .catch((error: unknown) => {

                if (!controller.signal.aborted) {

                    setErrorMessage(

                        error instanceof Error
                            ? error.message
                            : 'Unable to load your investments.'

                    );

                }

            })

            .finally(() => {

                if (!controller.signal.aborted) {

                    setIsLoading(false);

                }

            });

        return () => controller.abort();

    }, []);

    /* =====================================
       SELECTED INVESTMENT PRODUCT
    ===================================== */

    const selectedProduct = products.find(

        (product) =>
            product.product_id === Number(productId)

    );

    /* =====================================
       FILTER INVESTMENT RECORDS
    ===================================== */

    const filteredInvestments = investments.filter(

        (investment) =>

            statusFilter === 'All' ||
            investment.status === statusFilter

    );

    /* =====================================
       CLEAR NOTIFICATION MESSAGES
    ===================================== */

    function clearMessages() {

        setErrorMessage('');

        setSuccessMessage('');

    }

    /* =====================================
       RESET ADD INVESTMENT FORM
    ===================================== */

    function resetForm() {

        setProductId('');

        setDepositAmount('');

        setStartDate(getTodayDate());

    }

    /* =====================================
       OPEN ADD INVESTMENT FORM
    ===================================== */

    function openAddForm() {

        clearMessages();

        resetForm();

        setEditingInvestment(null);

        setDeletingInvestment(null);

        setShowForm(true);

    }

    /* =====================================
       CLOSE ADD INVESTMENT FORM
    ===================================== */

    function closeAddForm() {

        if (isSaving) return;

        setShowForm(false);

        resetForm();

    }

    /* =====================================
       CREATE INVESTMENT
    ===================================== */

    async function handleAddInvestment(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (isSaving) return;

        clearMessages();

        const amount = Number(depositAmount);

        if (!selectedProduct) {

            setErrorMessage(
                'Please select an investment product.'
            );

            return;

        }

        if (

            !Number.isFinite(amount) ||
            amount <= 0 ||
            amount > 9999999999.99

        ) {

            setErrorMessage(
                'Please enter a valid deposit amount.'
            );

            return;

        }

        if (amount < selectedProduct.minimum_deposit) {

            setErrorMessage(

                `The minimum deposit is ${
                    formatCurrency(
                        selectedProduct.minimum_deposit
                    )
                }.`

            );

            return;

        }

        if (!startDate) {

            setErrorMessage(
                'Please select an investment start date.'
            );

            return;

        }

        if (!csrfToken) {

            setErrorMessage(
                'Your session has expired. Please refresh the page.'
            );

            return;

        }

        setIsSaving(true);

        try {

            const data = await addInvestment({

                product_id: Number(productId),

                deposit_amount: amount,

                start_date: startDate

            }, csrfToken);

            applyResponse(data);

            setSuccessMessage(

                data.message ||
                'Your investment was added successfully.'

            );

            setShowForm(false);

            setStatusFilter('All');

            resetForm();

        } catch (error: unknown) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to add your investment.'

            );

        } finally {

            setIsSaving(false);

        }

    }

    /* =====================================
       OPEN UPDATE STATUS FORM
    ===================================== */

    function openStatusForm(investment: Investment) {

        clearMessages();

        setShowForm(false);

        setDeletingInvestment(null);

        setEditingInvestment(investment);

        setSelectedStatus(investment.status);

    }

    /* =====================================
       UPDATE INVESTMENT STATUS
    ===================================== */

    async function handleUpdateStatus(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (!editingInvestment || isSaving) return;

        clearMessages();

        if (!csrfToken) {

            setErrorMessage(
                'Please refresh your session.'
            );

            return;

        }

        setIsSaving(true);

        try {

            const data = await updateInvestmentStatus(

                editingInvestment.investment_id,

                selectedStatus,

                csrfToken

            );

            applyResponse(data);

            setSuccessMessage(

                data.message ||
                'Investment status updated successfully.'

            );

            setEditingInvestment(null);

            setStatusFilter('All');

        } catch (error: unknown) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to update your investment.'

            );

        } finally {

            setIsSaving(false);

        }

    }

    /* =====================================
       OPEN DELETE CONFIRMATION
    ===================================== */

    function openDeleteConfirmation(
        investment: Investment
    ) {

        clearMessages();

        setShowForm(false);

        setEditingInvestment(null);

        setDeletingInvestment(investment);

    }

    /* =====================================
       DELETE INVESTMENT
    ===================================== */

    async function handleDeleteInvestment() {

        if (!deletingInvestment || isSaving) return;

        clearMessages();

        if (!csrfToken) {

            setErrorMessage(
                'Please refresh your session.'
            );

            return;

        }

        setIsSaving(true);

        try {

            const data = await deleteInvestment(

                deletingInvestment.investment_id,

                csrfToken

            );

            applyResponse(data);

            setSuccessMessage(

                data.message ||
                'Investment deleted successfully.'

            );

            setDeletingInvestment(null);

        } catch (error: unknown) {

            setErrorMessage(

                error instanceof Error
                    ? error.message
                    : 'Unable to delete your investment.'

            );

        } finally {

            setIsSaving(false);

        }

    }

    /* =====================================
       PAGE INTERFACE
    ===================================== */

    return (

        <main className="investments-page">

            {/* =================================
                INVESTMENT HERO
            ================================= */}

            <section className="investments-hero">

                <div className="investments-container">

                    <span className="investments-eyebrow">

                        YOUR WEALTH. YOUR LEGACY.

                    </span>

                    <h1>My Investments</h1>

                    <p>

                        Invest with purpose. Build with confidence.
                        Monitor your financial portfolio and
                        take meaningful steps toward a stronger
                        financial future.

                    </p>

                </div>

            </section>

            {/* =================================
                PORTFOLIO SUMMARY
            ================================= */}

            <section className="investment-overview">

                <div className="investments-container">

                    <div className="investment-section-heading">

                        <span className="investments-eyebrow">

                            YOUR INVESTMENT SNAPSHOT

                        </span>

                        <h2>Your Wealth Portfolio</h2>

                        <p>

                            Strategic decisions today.
                            Extraordinary possibilities tomorrow.

                        </p>

                    </div>

                    {isLoading ? (

                        <p role="status">

                            Loading your investment portfolio...

                        </p>

                    ) : (

                        <div className="investment-summary-grid">

                            <article className="investment-summary-card">

                                <h3>Total Invested</h3>

                                <strong>

                                    {formatCurrency(
                                        summary.totalInvested
                                    )}

                                </strong>

                                <p>Recorded investment capital</p>

                            </article>

                            <article className="investment-summary-card">

                                <h3>Projected Returns</h3>

                                <strong>

                                    {formatCurrency(
                                        summary.projectedReturns
                                    )}

                                </strong>

                                <p>Estimated interest earnings</p>

                            </article>

                            <article className="investment-summary-card">

                                <h3>Active Investments</h3>

                                <strong>

                                    {summary.activeCount}

                                </strong>

                                <p>Your active financial records</p>

                            </article>

                            <article className="investment-summary-card">

                                <h3>Completed Investments</h3>

                                <strong>

                                    {summary.completedCount}

                                </strong>

                                <p>Completed investment records</p>

                            </article>

                        </div>

                    )}

                    {!isLoading && (

                        <div className="investment-maturity-summary">

                            <div>

                                <span>Maturing Soon</span>

                                <strong>

                                    {summary.maturingSoonCount}

                                </strong>

                            </div>

                            <div>

                                <span>Matured — Awaiting Review</span>

                                <strong>

                                    {summary.maturedCount}

                                </strong>

                            </div>

                            <div>

                                <span>Total Investment Records</span>

                                <strong>

                                    {summary.totalInvestments}

                                </strong>

                            </div>

                        </div>

                    )}

                </div>

            </section>

            {/* =================================
                PERSONAL INVESTMENT PORTFOLIO
            ================================= */}

            <section className="investment-portfolio">

                <div className="investments-container">

                    <div className="investment-portfolio-header">

                        <div>

                            <span className="investments-eyebrow">

                                BUILD YOUR FINANCIAL LEGACY

                            </span>

                            <h2>Your Investment Portfolio</h2>

                        </div>

                        <button

                            type="button"

                            className="investment-btn-gold"

                            onClick={openAddForm}

                            disabled={
                                isLoading ||
                                isSaving ||
                                !csrfToken
                            }

                        >

                            + New Investment

                        </button>

                    </div>

                    {/* Success Notification */}

                    {successMessage && (

                        <div

                            className="investment-alert-success"

                            role="status"

                        >

                            {successMessage}

                        </div>

                    )}

                    {/* Error Notification */}

                    {errorMessage && (

                        <div

                            className="investment-alert-error"

                            role="alert"

                        >

                            {errorMessage}

                        </div>

                    )}

                    {/* =================================
                        ADD INVESTMENT FORM
                    ================================= */}

                    {showForm && (

                        <section
                            id="investment-action-panel"
                            className="investment-form-panel"
                            tabIndex={-1}
                        >

                            <div className="investment-form-heading">

                                <span className="investments-eyebrow">

                                    INVEST IN YOUR FUTURE

                                </span>

                                <h3>Add New Investment</h3>

                                <p>

                                    Record a new investment
                                    in your personal portfolio.

                                </p>

                            </div>

                            <form onSubmit={handleAddInvestment}>

                                <div className="investment-form-grid">

                                    <div className="investment-form-group">

                                        <label htmlFor="investmentProduct">

                                            Investment Product

                                        </label>

                                        <select

                                            id="investmentProduct"

                                            value={productId}

                                            onChange={(event) =>
                                                setProductId(
                                                    event.target.value
                                                )
                                            }

                                            disabled={isSaving}

                                            required

                                        >

                                            <option value="">

                                                Select a product

                                            </option>

                                            {products.map((product) => (

                                                <option

                                                    key={product.product_id}

                                                    value={product.product_id}

                                                >

                                                    {product.product_name}

                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                    <div className="investment-form-group">

                                        <label htmlFor="depositAmount">

                                            Deposit Amount (CAD)

                                        </label>

                                        <input

                                            id="depositAmount"

                                            type="number"

                                            min={
                                                selectedProduct
                                                    ? Math.max(
                                                        0.01,
                                                        selectedProduct.minimum_deposit
                                                    )
                                                    : 0.01
                                            }

                                            max="9999999999.99"

                                            step="0.01"

                                            value={depositAmount}

                                            placeholder="0.00"

                                            onChange={(event) =>
                                                setDepositAmount(
                                                    event.target.value
                                                )
                                            }

                                            disabled={isSaving}

                                            required

                                        />

                                    </div>

                                    <div className="investment-form-group">

                                        <label htmlFor="investmentStartDate">

                                            Investment Start Date

                                        </label>

                                        <input

                                            id="investmentStartDate"

                                            type="date"

                                            min="1000-01-01"

                                            max="9999-12-31"

                                            value={startDate}

                                            onChange={(event) =>
                                                setStartDate(
                                                    event.target.value
                                                )
                                            }

                                            disabled={isSaving}

                                            required

                                        />

                                    </div>

                                </div>

                                {/* Selected Product Information */}

                                {selectedProduct && (

                                    <div className="investment-product-preview">

                                        <h4>Product Information</h4>

                                        <div className="investment-preview-grid">

                                            <div>

                                                <span>Product Type</span>

                                                <strong>

                                                    {selectedProduct.product_type}

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Annual Interest Rate</span>

                                                <strong>

                                                    {selectedProduct.interest_rate.toFixed(2)}%

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Minimum Deposit</span>

                                                <strong>

                                                    {formatCurrency(
                                                        selectedProduct.minimum_deposit
                                                    )}

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Investment Term</span>

                                                <strong>

                                                    {selectedProduct.term_months === null

                                                        ? 'Flexible Term'

                                                        : `${selectedProduct.term_months} Months`

                                                    }

                                                </strong>

                                            </div>

                                        </div>

                                    </div>

                                )}

                                <div className="investment-form-actions">

                                    <button

                                        type="button"

                                        className="investment-btn-secondary"

                                        onClick={closeAddForm}

                                        disabled={isSaving}

                                    >

                                        Cancel

                                    </button>

                                    <button

                                        type="submit"

                                        className="investment-btn-gold"

                                        disabled={isSaving}

                                    >

                                        {isSaving

                                            ? 'Saving...'

                                            : 'Add Investment'

                                        }

                                    </button>

                                </div>

                            </form>

                        </section>

                    )}

                    {/* =================================
                        UPDATE STATUS FORM
                    ================================= */}

                    {editingInvestment && (

                        <section
                            id="investment-action-panel"
                            className="investment-form-panel"
                            tabIndex={-1}
                        >

                            <div className="investment-form-heading">

                                <span className="investments-eyebrow">

                                    MANAGE YOUR PORTFOLIO

                                </span>

                                <h3>Update Investment Status</h3>

                                <p>

                                    {editingInvestment.product_name}

                                    {' — '}

                                    {formatCurrency(
                                        editingInvestment.deposit_amount
                                    )}

                                </p>

                            </div>

                            <form onSubmit={handleUpdateStatus}>

                                <div className="investment-form-group">

                                    <label htmlFor="investmentStatus">

                                        Investment Status

                                    </label>

                                    <select

                                        id="investmentStatus"

                                        value={selectedStatus}

                                        onChange={(event) =>
                                            setSelectedStatus(
                                                event.target.value as InvestmentStatus
                                            )
                                        }

                                        disabled={isSaving}

                                    >

                                        <option value="Active">

                                            Active

                                        </option>

                                        <option value="Completed">

                                            Completed

                                        </option>

                                        <option value="Cancelled">

                                            Cancelled

                                        </option>

                                    </select>

                                </div>

                                <div className="investment-form-actions">

                                    <button

                                        type="button"

                                        className="investment-btn-secondary"

                                        onClick={() =>
                                            setEditingInvestment(null)
                                        }

                                        disabled={isSaving}

                                    >

                                        Cancel

                                    </button>

                                    <button

                                        type="submit"

                                        className="investment-btn-gold"

                                        disabled={isSaving}

                                    >

                                        {isSaving

                                            ? 'Updating...'

                                            : 'Update Status'

                                        }

                                    </button>

                                </div>

                            </form>

                        </section>

                    )}

                    {/* =================================
                        DELETE CONFIRMATION
                    ================================= */}

                    {deletingInvestment && (

                        <section
                            id="investment-action-panel"
                            className="investment-delete-panel"
                            tabIndex={-1}
                        >

                            <h3>Delete Investment?</h3>

                            <p>

                                Are you sure you want to remove

                                {' '}

                                <strong>

                                    {deletingInvestment.product_name}

                                </strong>

                                {' '}

                                from your recorded portfolio?

                            </p>

                            <p>

                                This action cannot be undone.

                            </p>

                            <div className="investment-form-actions">

                                <button

                                    type="button"

                                    className="investment-btn-secondary"

                                    onClick={() =>
                                        setDeletingInvestment(null)
                                    }

                                    disabled={isSaving}

                                >

                                    Cancel

                                </button>

                                <button

                                    type="button"

                                    className="investment-btn-danger"

                                    onClick={handleDeleteInvestment}

                                    disabled={isSaving}

                                >

                                    {isSaving

                                        ? 'Deleting...'

                                        : 'Confirm Delete'

                                    }

                                </button>

                            </div>

                        </section>

                    )}

                    {/* =================================
                        PORTFOLIO FILTERS
                    ================================= */}

                    <div className="investment-filter-bar">

                        <div className="investment-filter-buttons">

                            {(
                                [
                                    'All',
                                    'Active',
                                    'Completed',
                                    'Cancelled'
                                ] as const
                            ).map((filter) => (

                                <button

                                    key={filter}

                                    type="button"

                                    className={
                                        `investment-filter-button ${
                                            statusFilter === filter
                                                ? 'active'
                                                : ''
                                        }`
                                    }

                                    aria-pressed={
                                        statusFilter === filter
                                    }

                                    onClick={() =>
                                        setStatusFilter(filter)
                                    }

                                >

                                    {filter === 'All'

                                        ? 'All Investments'

                                        : filter

                                    }

                                </button>

                            ))}

                        </div>

                        <span className="investment-results-count">

                            {filteredInvestments.length}

                            {' '}

                            {filteredInvestments.length === 1

                                ? 'investment'

                                : 'investments'

                            }

                        </span>

                    </div>

                    {/* =================================
                        INVESTMENT RECORDS
                    ================================= */}

                    {!isLoading && (

                        filteredInvestments.length === 0 ? (

                            <div className="investment-empty-state">

                                <h3>

                                    {errorMessage && !csrfToken

                                        ? 'Portfolio Unavailable'

                                        : 'No Investments Found'

                                    }

                                </h3>

                                <p>

                                    {errorMessage && !csrfToken

                                        ? 'Please refresh the page or log in again.'

                                        : statusFilter === 'All'

                                            ? 'Begin your wealth-building journey by recording your first investment.'

                                            : 'There are no investments matching this filter.'

                                    }

                                </p>

                            </div>

                        ) : (

                            <div className="investment-card-grid">

                                {filteredInvestments.map((investment) => (

                                    <article

                                        className="investment-card"

                                        key={investment.investment_id}

                                    >

                                        {/* Investment Card Header */}

                                        <div className="investment-card-header">

                                            <div>

                                                <span className="investment-product-type">

                                                    {investment.product_type}

                                                </span>

                                                <h3>

                                                    {investment.product_name}

                                                </h3>

                                            </div>

                                            <span

                                                className={
                                                    `investment-status ${
                                                        investment.displayStatus
                                                            .toLowerCase()
                                                            .replace(/\s+/g, '-')
                                                    }`
                                                }

                                            >

                                                {investment.displayStatus}

                                            </span>

                                        </div>

                                        {/* Investment Capital */}

                                        <div className="investment-capital">

                                            <span>Recorded Deposit</span>

                                            <strong>

                                                {formatCurrency(
                                                    investment.deposit_amount
                                                )}

                                            </strong>

                                        </div>

                                        {/* Investment Details */}

                                        <div className="investment-details-grid">

                                            <div>

                                                <span>Annual Interest Rate</span>

                                                <strong>

                                                    {investment.interest_rate.toFixed(2)}%

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Start Date</span>

                                                <strong>

                                                    {formatDate(
                                                        investment.start_date
                                                    )}

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Maturity Date</span>

                                                <strong>

                                                    {formatDate(
                                                        investment.maturity_date
                                                    )}

                                                </strong>

                                            </div>

                                            <div>

                                                <span>Recorded Status</span>

                                                <strong>

                                                    {investment.status}

                                                </strong>

                                            </div>

                                        </div>

                                        {/* Estimated Investment Returns */}

                                        {investment.estimatedTotal !== null && (

                                            <div className="investment-return-panel">

                                                <div>

                                                    <span>

                                                        Estimated Interest

                                                    </span>

                                                    <strong>

                                                        {formatCurrency(
                                                            investment.estimatedInterest ?? 0
                                                        )}

                                                    </strong>

                                                </div>

                                                <div>

                                                    <span>

                                                        Estimated Maturity Value

                                                    </span>

                                                    <strong>

                                                        {formatCurrency(
                                                            investment.estimatedTotal
                                                        )}

                                                    </strong>

                                                </div>

                                            </div>

                                        )}

                                        {/* Investment Maturity Progress */}

                                        {investment.progress !== null && (

                                            <div className="investment-progress">

                                                <div className="investment-progress-heading">

                                                    <span>Maturity Progress</span>

                                                    <strong>

                                                        {investment.progress.toFixed(2)}%

                                                    </strong>

                                                </div>

                                                <div

                                                    className="investment-progress-track"

                                                    role="progressbar"

                                                    aria-label="Investment maturity progress"

                                                    aria-valuemin={0}

                                                    aria-valuemax={100}

                                                    aria-valuenow={
                                                        Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                investment.progress
                                                            )
                                                        )
                                                    }

                                                >

                                                    <div

                                                        className="investment-progress-fill"

                                                        style={{

                                                            width: `${
                                                                Math.min(
                                                                    100,
                                                                    Math.max(
                                                                        0,
                                                                        investment.progress
                                                                    )
                                                                )
                                                            }%`

                                                        }}

                                                    />

                                                </div>

                                                <p>

                                                    {investment.remainingDays === 0

                                                        ? 'Investment has reached maturity.'

                                                        : `${investment.remainingDays ?? 0} days until maturity.`

                                                    }

                                                </p>

                                            </div>

                                        )}

                                        {/* Flexible Term Information */}

                                        {investment.maturity_date === null && (

                                            <div className="investment-flexible-note">

                                                This investment has a flexible
                                                term with no recorded fixed
                                                maturity date.

                                            </div>

                                        )}

                                        {/* Investment Management Actions */}

                                        <div className="investment-card-actions">

                                            <button

                                                type="button"

                                                className="investment-btn-primary"

                                                onClick={() =>
                                                    openStatusForm(investment)
                                                }

                                                disabled={isSaving}

                                            >

                                                Update Status

                                            </button>

                                            <button

                                                type="button"

                                                className="investment-btn-delete"

                                                onClick={() =>
                                                    openDeleteConfirmation(
                                                        investment
                                                    )
                                                }

                                                disabled={isSaving}

                                            >

                                                Delete

                                            </button>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )

                    )}

                    {/* Financial Information Disclaimer */}

                    <p className="investment-disclaimer">

                        Investments are self-recorded for personal
                        financial planning. Estimated returns are
                        illustrative and are not guaranteed.
                        SheRock Financial does not execute investment
                        transactions or hold client funds.

                    </p>

                </div>

            </section>

        </main>

    );

}

export default Investments;