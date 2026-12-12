/* ========================================
   SHEROCK FINANCIAL
   Financial Products Page
   Discover. Compare. Grow.
======================================== */

// Import React hooks.
import { useEffect, useMemo, useState } from 'react';

// Import financial product models.
import type {
    Product,
    ProductSummary,
    ProductSortOption
} from '../models/Product';

// Import financial product service.
import { getProducts } from '../services/productService';

// Import page styling.
import './Products.css';


/* ========================================
   CURRENCY FORMATTER
======================================== */

const formatCurrency = (amount: number): string => {

    return new Intl.NumberFormat('en-CA', {

        style: 'currency',

        currency: 'CAD'

    }).format(amount);

};


/* ========================================
   INTEREST RATE FORMATTER
======================================== */

const formatRate = (rate: number): string => {

    return `${rate.toFixed(2)}%`;

};


/* ========================================
   INVESTMENT TERM FORMATTER
======================================== */

const formatTerm = (months: number | null): string => {

    return months === null

        ? 'Flexible Term'

        : `${months} months`;

};


/* ========================================
   DEFAULT PRODUCT SUMMARY
======================================== */

const defaultSummary: ProductSummary = {

    totalProducts: 0,

    totalCategories: 0,

    highestRate: null,

    lowestDeposit: null,

    flexibleProducts: 0

};


/* ========================================
   PRODUCTS PAGE COMPONENT
======================================== */

function Products() {

    /* ========================================
       PRODUCT STATE MANAGEMENT
    ======================================== */

    const [products, setProducts] = useState<Product[]>([]);

    const [categories, setCategories] = useState<string[]>([]);

    const [summary, setSummary] = useState<ProductSummary>(
        defaultSummary
    );


    /* ========================================
       LOADING AND ERROR STATE
    ======================================== */

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState('');

    const [comparisonMessage, setComparisonMessage] = useState('');

    const [reloadKey, setReloadKey] = useState(0);


    /* ========================================
       SEARCH, FILTER AND SORT STATE
    ======================================== */

    const [searchTerm, setSearchTerm] = useState('');

    const [selectedCategory, setSelectedCategory] = useState('all');

    const [sortBy, setSortBy] = useState<ProductSortOption>(
        'rate-high'
    );


    /* ========================================
       PRODUCT COMPARISON STATE
    ======================================== */

    const [selectedProducts, setSelectedProducts] = useState<number[]>(
        []
    );


    /* ========================================
       LOAD FINANCIAL PRODUCTS
    ======================================== */

    useEffect(() => {

        let isActive = true;

        async function loadProducts() {

            try {

                setIsLoading(true);

                setErrorMessage('');

                const response = await getProducts();

                if (!isActive) {

                    return;

                }

                const loadedProducts = response.products ?? [];

                setProducts(loadedProducts);

                setCategories(response.categories ?? []);

                setSummary(response.summary ?? defaultSummary);

                // Remove comparison selections that no longer exist.
                setSelectedProducts(previous =>

                    previous.filter(id =>

                        loadedProducts.some(

                            product => product.product_id === id

                        )

                    )

                );

            } catch (error) {

                if (!isActive) {

                    return;

                }

                setErrorMessage(

                    error instanceof Error

                        ? error.message

                        : 'Unable to load financial products.'

                );

            } finally {

                if (isActive) {

                    setIsLoading(false);

                }

            }

        }

        void loadProducts();

        return () => {

            isActive = false;

        };

    }, [reloadKey]);


    /* ========================================
       FILTER AND SORT FINANCIAL PRODUCTS
    ======================================== */

    const filteredProducts = useMemo(() => {

        const query = searchTerm.trim().toLowerCase();

        const results = products.filter(product => {

            const matchesCategory =

                selectedCategory === 'all' ||

                product.product_type === selectedCategory;

            const matchesSearch =

                product.product_name.toLowerCase().includes(query) ||

                product.product_type.toLowerCase().includes(query) ||

                product.description.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;

        });


        /* ========================================
           SORTING LOGIC
        ======================================== */

        results.sort((a, b) => {

            switch (sortBy) {

                case 'rate-low':

                    return a.interest_rate - b.interest_rate;


                case 'term-short':

                    return (

                        (a.term_months ?? Number.MAX_SAFE_INTEGER) -

                        (b.term_months ?? Number.MAX_SAFE_INTEGER)

                    );


                case 'deposit-low':

                    return a.minimum_deposit - b.minimum_deposit;


                case 'name-az':

                    return a.product_name.localeCompare(
                        b.product_name
                    );


                case 'rate-high':

                    return b.interest_rate - a.interest_rate;


                default:

                    return b.interest_rate - a.interest_rate;

            }

        });

        return results;

    }, [products, searchTerm, selectedCategory, sortBy]);


    /* ========================================
       SELECTED COMPARISON PRODUCTS
    ======================================== */

    const comparisonProducts = useMemo(() => {

        return selectedProducts

            .map(id =>

                products.find(

                    product => product.product_id === id

                )

            )

            .filter(

                (product): product is Product =>

                    product !== undefined

            );

    }, [products, selectedProducts]);


    /* ========================================
       TOGGLE PRODUCT COMPARISON
    ======================================== */

    function toggleComparison(productId: number) {

        setComparisonMessage('');

        if (selectedProducts.includes(productId)) {

            setSelectedProducts(previous =>

                previous.filter(id => id !== productId)

            );

            return;

        }

        if (selectedProducts.length >= 3) {

            setComparisonMessage(

                'You can compare up to three financial products.'

            );

            return;

        }

        setSelectedProducts(previous => [

            ...previous,

            productId

        ]);

    }


    /* ========================================
       REMOVE COMPARISON PRODUCT
    ======================================== */

    function removeComparison(productId: number) {

        setSelectedProducts(previous =>

            previous.filter(id => id !== productId)

        );

        setComparisonMessage('');

    }


    /* ========================================
       CLEAR PRODUCT COMPARISON
    ======================================== */

    function clearComparison() {

        setSelectedProducts([]);

        setComparisonMessage('');

    }


    /* ========================================
       RESET SEARCH AND FILTERS
    ======================================== */

    function clearFilters() {

        setSearchTerm('');

        setSelectedCategory('all');

        setSortBy('rate-high');

    }


    /* ========================================
       RENDER FINANCIAL PRODUCTS PAGE
    ======================================== */

    return (

        <main className="financial-products-page">

            {/* ========================================
                FINANCIAL PRODUCTS HERO
            ======================================== */}

            <section className="financial-products-hero">

                <div className="financial-products-hero-content">

                    <p className="financial-products-eyebrow">

                        DISCOVER. COMPARE. GROW.

                    </p>

                    <h1>Investment Products</h1>

                    <p className="financial-products-hero-description">

                        Your financial future begins with informed
                        decisions. Explore opportunities, compare
                        investment options, and build your wealth
                        with confidence.

                    </p>

                    <a
                        href="#financial-product-marketplace"
                        className="financial-products-hero-button"
                    >

                        Explore Our Products

                    </a>

                </div>

            </section>


            {/* ========================================
                LOADING STATE
            ======================================== */}

            {isLoading && (

                <section
                    className="financial-products-loading"
                    role="status"
                >

                    <div className="financial-products-spinner"></div>

                    <h2>Discovering Opportunities</h2>

                    <p>

                        Loading your financial product marketplace...

                    </p>

                </section>

            )}


            {/* ========================================
                ERROR STATE
            ======================================== */}

            {!isLoading && errorMessage && (

                <section className="financial-products-error">

                    <h2>Unable to Load Products</h2>

                    <p role="alert">

                        {errorMessage}

                    </p>

                    <button
                        type="button"
                        onClick={() => setReloadKey(previous => previous + 1)}
                    >

                        Try Again

                    </button>

                </section>

            )}


            {/* ========================================
                FINANCIAL PRODUCTS CONTENT
            ======================================== */}

            {!isLoading && !errorMessage && (

                <>

                    {/* ========================================
                        PRODUCT MARKET OVERVIEW
                    ======================================== */}

                    <section className="financial-products-overview">

                        <div className="financial-products-container">

                            <div className="financial-products-section-heading">

                                <p className="financial-products-eyebrow">

                                    YOUR FINANCIAL OPPORTUNITIES

                                </p>

                                <h2>Discover Your Possibilities</h2>

                                <p>

                                    Explore the financial products
                                    available in our marketplace.

                                </p>

                            </div>


                            {/* ========================================
                                PRODUCT SUMMARY CARDS
                            ======================================== */}

                            <div className="financial-products-summary-grid">

                                <article className="financial-products-summary-card">

                                    <h3>Available Products</h3>

                                    <strong>

                                        {summary.totalProducts}

                                    </strong>

                                    <p>Financial opportunities</p>

                                </article>


                                <article className="financial-products-summary-card">

                                    <h3>Highest Sample Rate</h3>

                                    <strong>

                                        {summary.highestRate !== null

                                            ? formatRate(summary.highestRate)

                                            : '—'}

                                    </strong>

                                    <p>Illustrative annual rate</p>

                                </article>


                                <article className="financial-products-summary-card">

                                    <h3>Minimum Entry Deposit</h3>

                                    <strong>

                                        {summary.lowestDeposit !== null

                                            ? formatCurrency(summary.lowestDeposit)

                                            : '—'}

                                    </strong>

                                    <p>Lowest recorded minimum</p>

                                </article>


                                <article className="financial-products-summary-card">

                                    <h3>Flexible Products</h3>

                                    <strong>

                                        {summary.flexibleProducts}

                                    </strong>

                                    <p>No recorded fixed term</p>

                                </article>

                            </div>

                        </div>

                    </section>


                    {/* ========================================
                        FINANCIAL PRODUCT MARKETPLACE
                    ======================================== */}

                    <section
                        id="financial-product-marketplace"
                        className="financial-products-marketplace"
                    >

                        <div className="financial-products-container">

                            <div className="financial-products-section-heading">

                                <p className="financial-products-eyebrow">

                                    INVEST IN YOUR TOMORROW

                                </p>

                                <h2>Explore Financial Products</h2>

                                <p>

                                    Compare illustrative interest rates,
                                    investment terms, and minimum deposits
                                    to better understand your options.

                                </p>

                            </div>


                            {/* ========================================
                                SEARCH AND SORT CONTROLS
                            ======================================== */}

                            <div className="financial-products-toolbar">

                                <div className="financial-products-field">

                                    <label htmlFor="financialProductSearch">

                                        Search Products

                                    </label>

                                    <input
                                        id="financialProductSearch"
                                        type="search"
                                        placeholder="Search GIC, TFSA, RRSP..."
                                        value={searchTerm}
                                        onChange={event =>

                                            setSearchTerm(event.target.value)

                                        }
                                    />

                                </div>


                                <div className="financial-products-field">

                                    <label htmlFor="financialProductSort">

                                        Sort Products

                                    </label>

                                    <select
                                        id="financialProductSort"
                                        value={sortBy}
                                        onChange={event =>

                                            setSortBy(

                                                event.target.value as ProductSortOption

                                            )

                                        }
                                    >

                                        <option value="rate-high">

                                            Highest Interest Rate

                                        </option>

                                        <option value="rate-low">

                                            Lowest Interest Rate

                                        </option>

                                        <option value="term-short">

                                            Shortest Fixed Term

                                        </option>

                                        <option value="deposit-low">

                                            Lowest Minimum Deposit

                                        </option>

                                        <option value="name-az">

                                            Product Name (A–Z)

                                        </option>

                                    </select>

                                </div>


                                <button
                                    type="button"
                                    className="financial-products-clear-button"
                                    onClick={clearFilters}
                                >

                                    Clear Filters

                                </button>

                            </div>


                            {/* ========================================
                                CATEGORY FILTERS
                            ======================================== */}

                            <div
                                className="financial-products-category-bar"
                                aria-label="Product categories"
                            >

                                <button
                                    type="button"
                                    className={

                                        selectedCategory === 'all'

                                            ? 'financial-products-filter active'

                                            : 'financial-products-filter'

                                    }
                                    aria-pressed={selectedCategory === 'all'}
                                    onClick={() => setSelectedCategory('all')}
                                >

                                    All Products

                                </button>


                                {categories.map(category => (

                                    <button
                                        key={category}
                                        type="button"
                                        className={

                                            selectedCategory === category

                                                ? 'financial-products-filter active'

                                                : 'financial-products-filter'

                                        }
                                        aria-pressed={selectedCategory === category}
                                        onClick={() => setSelectedCategory(category)}
                                    >

                                        {category}

                                    </button>

                                ))}


                                <span
                                    className="financial-products-results-count"
                                    role="status"
                                >

                                    {filteredProducts.length}

                                    {' '}

                                    {filteredProducts.length === 1

                                        ? 'product'

                                        : 'products'}

                                    {' '}found

                                </span>

                            </div>


                            {/* ========================================
                                COMPARISON SELECTION NOTICE
                            ======================================== */}

                            <div className="financial-products-selection-bar">

                                <p>

                                    <strong>

                                        {selectedProducts.length} of 3

                                    </strong>

                                    {' '}products selected for comparison

                                </p>

                                {selectedProducts.length > 0 && (

                                    <a href="#financial-products-comparison">

                                        View Comparison ↓

                                    </a>

                                )}

                            </div>


                            {comparisonMessage && (

                                <p
                                    className="financial-products-comparison-message"
                                    role="alert"
                                >

                                    {comparisonMessage}

                                </p>

                            )}


                            {/* ========================================
                                PRODUCT CARDS
                            ======================================== */}

                            {filteredProducts.length > 0 ? (

                                <div className="financial-products-grid">

                                    {filteredProducts.map(product => {

                                        const isSelected = selectedProducts.includes(

                                            product.product_id

                                        );

                                        return (

                                            <article
                                                key={product.product_id}
                                                className={

                                                    isSelected

                                                        ? 'financial-product-card selected'

                                                        : 'financial-product-card'

                                                }
                                            >

                                                {/* PRODUCT HEADER */}

                                                <div className="financial-product-card-header">

                                                    <span className="financial-product-category">

                                                        {product.product_type}

                                                    </span>

                                                    <span className="financial-product-term-badge">

                                                        {product.term_months === null

                                                            ? 'Flexible Term'

                                                            : 'Fixed Term'}

                                                    </span>

                                                </div>


                                                {/* PRODUCT NAME */}

                                                <h3>

                                                    {product.product_name}

                                                </h3>


                                                {/* INTEREST RATE */}

                                                <div className="financial-product-rate">

                                                    <strong>

                                                        {formatRate(product.interest_rate)}

                                                    </strong>

                                                    <span>

                                                        Illustrative Annual Rate

                                                    </span>

                                                </div>


                                                {/* PRODUCT DESCRIPTION */}

                                                <p className="financial-product-description">

                                                    {product.description}

                                                </p>


                                                {/* PRODUCT DETAILS */}

                                                <div className="financial-product-details">

                                                    <div>

                                                        <span>Investment Term</span>

                                                        <strong>

                                                            {formatTerm(product.term_months)}

                                                        </strong>

                                                    </div>


                                                    <div>

                                                        <span>Minimum Deposit</span>

                                                        <strong>

                                                            {formatCurrency(

                                                                product.minimum_deposit

                                                            )}

                                                        </strong>

                                                    </div>


                                                    <div>

                                                        <span>Interest Payout</span>

                                                        <strong>

                                                            {product.payout_frequency}

                                                        </strong>

                                                    </div>

                                                </div>


                                                {/* COMPARISON BUTTON */}

                                                <button
                                                    type="button"
                                                    className={

                                                        isSelected

                                                            ? 'financial-product-compare-button selected'

                                                            : 'financial-product-compare-button'

                                                    }
                                                    aria-pressed={isSelected}
                                                    onClick={() =>

                                                        toggleComparison(product.product_id)

                                                    }
                                                >

                                                    {isSelected

                                                        ? '✓ Added to Comparison'

                                                        : '+ Compare This Product'}

                                                </button>

                                            </article>

                                        );

                                    })}

                                </div>

                            ) : (

                                /* ========================================
                                   EMPTY PRODUCT STATE
                                ======================================== */

                                <div className="financial-products-empty">

                                    <h3>

                                        No Financial Products Found

                                    </h3>

                                    <p>

                                        No products match your current
                                        search or selected category.

                                    </p>

                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                    >

                                        Reset Filters

                                    </button>

                                </div>

                            )}

                        </div>

                    </section>


                    {/* ========================================
                        PRODUCT COMPARISON SECTION
                    ======================================== */}

                    <section
                        id="financial-products-comparison"
                        className="financial-products-comparison"
                    >

                        <div className="financial-products-container">

                            <div className="financial-products-section-heading">

                                <p className="financial-products-eyebrow">

                                    KNOW MORE. PLAN BETTER.

                                </p>

                                <h2>Compare Your Opportunities</h2>

                                <p>

                                    Select up to three financial products
                                    and compare their features side by side.

                                </p>

                            </div>


                            {comparisonProducts.length > 0 ? (

                                <div className="financial-products-comparison-panel">

                                    {/* COMPARISON HEADER */}

                                    <div className="financial-products-comparison-header">

                                        <h3>

                                            Your Product Comparison

                                        </h3>

                                        <button
                                            type="button"
                                            onClick={clearComparison}
                                            className="financial-products-clear-button"
                                        >

                                            Clear Comparison

                                        </button>

                                    </div>


                                    <p className="financial-products-swipe-hint">

                                        Scroll horizontally to view more →

                                    </p>


                                    {/* ========================================
                                        SIDE-BY-SIDE COMPARISON TABLE
                                    ======================================== */}

                                    <div
                                        className="financial-products-table-wrapper"
                                        tabIndex={0}
                                        role="region"
                                        aria-label="Financial product comparison table"
                                    >

                                        <table className="financial-products-table">

                                            <thead>

                                                <tr>

                                                    <th scope="col">

                                                        Product Features

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <th
                                                            key={product.product_id}
                                                            scope="col"
                                                        >

                                                            <span>

                                                                {product.product_type}

                                                            </span>

                                                            <h4>

                                                                {product.product_name}

                                                            </h4>

                                                        </th>

                                                    ))}

                                                </tr>

                                            </thead>


                                            <tbody>

                                                {/* INTEREST RATE */}

                                                <tr>

                                                    <th scope="row">

                                                        Annual Sample Rate

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td
                                                            key={product.product_id}
                                                            className="financial-products-table-rate"
                                                        >

                                                            {formatRate(

                                                                product.interest_rate

                                                            )}

                                                        </td>

                                                    ))}

                                                </tr>


                                                {/* INVESTMENT TERM */}

                                                <tr>

                                                    <th scope="row">

                                                        Investment Term

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td key={product.product_id}>

                                                            {formatTerm(

                                                                product.term_months

                                                            )}

                                                        </td>

                                                    ))}

                                                </tr>


                                                {/* MINIMUM DEPOSIT */}

                                                <tr>

                                                    <th scope="row">

                                                        Minimum Deposit

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td key={product.product_id}>

                                                            {formatCurrency(

                                                                product.minimum_deposit

                                                            )}

                                                        </td>

                                                    ))}

                                                </tr>


                                                {/* PAYOUT FREQUENCY */}

                                                <tr>

                                                    <th scope="row">

                                                        Interest Payout

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td key={product.product_id}>

                                                            {product.payout_frequency}

                                                        </td>

                                                    ))}

                                                </tr>


                                                {/* PRODUCT DESCRIPTION */}

                                                <tr>

                                                    <th scope="row">

                                                        Description

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td key={product.product_id}>

                                                            {product.description}

                                                        </td>

                                                    ))}

                                                </tr>


                                                {/* REMOVE PRODUCT */}

                                                <tr>

                                                    <th scope="row">

                                                        Manage Comparison

                                                    </th>

                                                    {comparisonProducts.map(product => (

                                                        <td key={product.product_id}>

                                                            <button
                                                                type="button"
                                                                className="financial-products-remove-button"
                                                                onClick={() =>

                                                                    removeComparison(

                                                                        product.product_id

                                                                    )

                                                                }
                                                                aria-label={`Remove ${product.product_name} from comparison`}
                                                            >

                                                                Remove Product

                                                            </button>

                                                        </td>

                                                    ))}

                                                </tr>

                                            </tbody>

                                        </table>

                                    </div>

                                </div>

                            ) : (

                                /* ========================================
                                   EMPTY COMPARISON STATE
                                ======================================== */

                                <div className="financial-products-comparison-empty">

                                    <h3>

                                        Your Comparison Starts Here

                                    </h3>

                                    <p>

                                        Select financial products from
                                        the marketplace above to begin
                                        comparing their features.

                                    </p>

                                    <a href="#financial-product-marketplace">

                                        Explore Financial Products

                                    </a>

                                </div>

                            )}

                        </div>

                    </section>


                    {/* ========================================
                        FINANCIAL EDUCATION DISCLAIMER
                    ======================================== */}

                    <section className="financial-products-disclaimer">

                        <div className="financial-products-container">

                            <h3>Make Informed Financial Decisions</h3>

                            <p>

                                Financial products and interest rates
                                displayed on SheRock Financial are
                                illustrative and intended for educational
                                and personal financial planning purposes.

                                Actual rates, eligibility requirements,
                                terms, and returns may vary by financial
                                institution and investment.

                            </p>

                            <p>

                                TFSAs and RRSPs are registered account
                                types, not investments with guaranteed
                                interest rates. Returns depend on the
                                investments held within those accounts.

                            </p>

                            <p>

                                SheRock Financial does not execute
                                investment transactions, hold client
                                funds, or provide personalized
                                financial advice.

                            </p>

                        </div>

                    </section>

                </>

            )}

        </main>

    );

}


/* ========================================
   EXPORT PRODUCTS PAGE
======================================== */

export default Products;