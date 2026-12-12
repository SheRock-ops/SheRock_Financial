
/* =========================================
   SHEROCK FINANCIAL 2.0
   Financial Services Component
========================================= */

// Define the available financial services.
const services = [

    {
        id: '01',
        title: 'Savings Goals',
        description:
            'Create meaningful savings goals and track your progress toward financial success.'
    },

    {
        id: '02',
        title: 'GIC Investments',
        description:
            'Explore term deposit and GIC products, compare options, and understand returns.'
    },

    {
        id: '03',
        title: 'Investment Calculator',
        description:
            'Estimate your potential investment growth with our easy-to-use financial calculator.'
    }

];

function Services() {

    return (

        <section className="services">

            <p className="section-label">
                FINANCIAL SOLUTIONS
            </p>

            <h2>Plan Today. Prosper Tomorrow.</h2>

            <div className="service-container">

                {/* Render financial service cards dynamically. */}
                {services.map((service) => (

                    <article
                        className="service-card"
                        key={service.id}
                    >

                        <div className="service-icon">
                            {service.id}
                        </div>

                        <h3>{service.title}</h3>

                        <p>{service.description}</p>

                    </article>

                ))}

            </div>

        </section>

    );

}

export default Services;
