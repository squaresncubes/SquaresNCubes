export type Service = {
    id: string;
    category: 'Digital' | 'Spatial';
    title: string;
    summary: string;
    scope: string[];
    stages: string[];
    fit: string;
    output: string;
};

export const services: Service[] = [
    {
        id: 'websites',
        category: 'Digital',
        title: 'Websites',
        summary: 'We design responsive websites around the people you want to reach and the actions you want them to take.',
        scope: ['Site structure and content planning', 'Art direction and responsive layouts', 'Development and content management', 'Accessibility, performance and search checks'],
        stages: ['Plan', 'Design', 'Build', 'Launch'],
        fit: 'Studios, growing businesses and brands launching a new offer or refreshing their online presence.',
        output: 'A live website, editable page templates and a guide for your team.',
    },
    {
        id: 'web-apps',
        category: 'Digital',
        title: 'Web Apps',
        summary: 'We turn everyday workflows into browser-based tools, from client portals to dashboards that bring scattered data together.',
        scope: ['User roles and workflow mapping', 'Interactive prototypes', 'Application development and integrations', 'Testing, deployment and monitoring'],
        stages: ['Map', 'Prototype', 'Build', 'Test'],
        fit: 'Teams replacing spreadsheets, connecting systems or launching a subscription product.',
        output: 'A working web app, connected APIs, source code and deployment notes.',
    },
    {
        id: 'mobile-apps',
        category: 'Digital',
        title: 'Mobile Applications',
        summary: 'We build iOS and Android apps around the tasks people need to complete on the move, from making a booking to recording a site visit.',
        scope: ['Mobile journeys and touch interactions', 'iOS and Android development', 'Device features, notifications and offline use', 'Device testing and store submission'],
        stages: ['Explore', 'Design', 'Develop', 'Release'],
        fit: 'Consumer services, booking platforms and teams working in the field.',
        output: 'Tested app builds, store listing assets and release documentation.',
    },
    {
        id: 'ai-models',
        category: 'Digital',
        title: 'AI Models',
        summary: 'We adapt AI models to a specific task, such as finding answers in your documents or sorting incoming requests, and test them on real examples.',
        scope: ['Task definition and data review', 'Model selection and adaptation', 'Accuracy testing and human review', 'API integration and monitoring'],
        stages: ['Define', 'Adapt', 'Evaluate', 'Deploy'],
        fit: 'Teams with repetitive document, image or data tasks and examples of what a good result looks like.',
        output: 'A model integration, evaluation results, documented limitations and a monitoring plan.',
    },
    {
        id: 'ui-ux',
        category: 'Digital',
        title: 'UI/UX Design',
        summary: 'We study how people use your product, test new ways through it and design the screens and components your team can build from.',
        scope: ['User interviews and usability reviews', 'Navigation and wireframes', 'Interactive prototypes and testing', 'Design systems and developer handoff'],
        stages: ['Study', 'Sketch', 'Test', 'Refine'],
        fit: 'Founders validating an idea and product teams improving a complex interface.',
        output: 'A tested prototype, screen designs and a reusable component library.',
    },
    {
        id: 'ecommerce',
        category: 'Digital',
        title: 'E-commerce',
        summary: 'We design online shops that help customers compare products, choose the right option and check out easily on any device.',
        scope: ['Catalogue structure and filters', 'Storefront and product page design', 'Checkout, payment and shipping setup', 'Inventory integrations and order testing'],
        stages: ['Plan', 'Design', 'Connect', 'Launch'],
        fit: 'Retailers selling online for the first time or moving an existing catalogue to a new platform.',
        output: 'A working storefront, configured checkout and a guide to managing orders and stock.',
    },
    {
        id: 'architecture',
        category: 'Spatial',
        title: 'Architecture',
        summary: 'We shape buildings around their site, climate and the daily routines of the people who will use them.',
        scope: ['Site, climate and orientation studies', 'Plans, elevations and 3D visualisation', 'Façade and material selection', 'Structural and building services coordination'],
        stages: ['Listen', 'Plan', 'Resolve', 'Document'],
        fit: 'New homes, villas, commercial buildings and renovations.',
        output: 'A concept book, planning package, coordinated construction drawings and site clarifications.',
    },
    {
        id: 'interiors',
        category: 'Spatial',
        title: 'Interior Design',
        summary: 'We plan how rooms connect and choose materials, light and furniture to suit the way each space is used.',
        scope: ['Space planning and circulation', 'Materials, colours and finishes', 'Lighting design', 'Custom furniture and joinery'],
        stages: ['Listen', 'Compose', 'Sample', 'Refine'],
        fit: 'Homes, workplaces, hospitality and retail interiors.',
        output: 'Material studies, 3D views, detail drawings and furniture schedules.',
    },
    {
        id: 'spatial-strategy',
        category: 'Spatial',
        title: 'Spatial Strategy',
        summary: 'We test different ways to use a site or floor plan before you commit to a design or construction budget.',
        scope: ['Site and floor plan feasibility', 'Movement and room relationships', 'Area requirements and master planning', 'Brand experience and design direction'],
        stages: ['Audit', 'Map', 'Test', 'Direct'],
        fit: 'Early-stage developments, growing businesses and projects with several possible layouts.',
        output: 'A feasibility study, alternative layouts and a design brief.',
    },
    {
        id: 'project-delivery',
        category: 'Spatial',
        title: 'Project Delivery',
        summary: 'We coordinate consultants, trades and suppliers, checking costs and the quality of work on site through to handover.',
        scope: ['Scope and cost planning', 'Consultant and vendor coordination', 'Site supervision and approvals', 'Defect checks and final handover'],
        stages: ['Plan', 'Coordinate', 'Inspect', 'Close'],
        fit: 'Clients who need one point of contact during construction and fit-out.',
        output: 'A tender package, review records, site reports and a handover checklist.',
    },
];
