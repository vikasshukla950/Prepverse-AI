"""Original practice prompts for Indian IT services interview preparation.

These are illustrative exercises, not a claim about actual company interviews.
"""

INDIA_BANK = {
    "TCS": [
        ("Tell me about a college project and the part you owned.", ["project", "built|implemented|developed", "result|learned|outcome"]),
        ("How would you explain a primary key and a foreign key using an example?", ["primary", "foreign", "reference|relationship"]),
        ("What happens when a Java method is overloaded versus overridden?", ["overload|overloading", "override|overriding", "signature|runtime|compile"]),
        ("Describe a time you helped a teammate meet a deadline.", ["team|teammate", "help|action", "result|learned|deadline"]),
        ("A program returns the wrong result on one input. How would you investigate?", ["reproduce|test", "debug|trace", "verify|fix"]),
    ],
    "Infosys": [
        ("Tell me about a project where you learned a new technology quickly.", ["project", "learn|practice", "result|built"]),
        ("How would you normalize a customer and orders table?", ["customer", "order", "dependency|normalization|3nf"]),
        ("How would you design a REST endpoint for submitting a support ticket?", ["post|http", "validation|validate", "status|response"]),
        ("Describe a time you explained a technical idea to a nontechnical teammate.", ["explain|explained", "example|analogy", "feedback|understood|result"]),
        ("What tests would you write for a function that calculates an invoice total?", ["unit|test", "boundary|empty|zero", "tax|total|discount"]),
    ],
    "Wipro": [
        ("Walk me through an application you built and how you tested it.", ["application|project", "test", "result|fixed|learned"]),
        ("How would you choose between an array and a linked list?", ["array", "linked list", "access|insert|memory"]),
        ("A nightly batch job fails halfway through. How could it safely resume?", ["checkpoint|progress", "retry|resume", "duplicate|idempotent"]),
        ("Tell me about a time you handled competing priorities.", ["priority|priorities", "deadline|time", "result|outcome"]),
        ("How would you investigate an API that occasionally times out?", ["logs|metrics", "latency|timeout", "retry|trace|bottleneck"]),
    ],
    "HCLTech": [
        ("Tell me about a technical issue you diagnosed in a project.", ["issue|problem", "debug|investigate|logs", "fix|result"]),
        ("How would you monitor the health of a cloud-hosted application?", ["metrics|monitor", "latency|error", "alert|dashboard"]),
        ("What is the difference between a process and a thread?", ["process", "thread", "memory|shared|resource"]),
        ("Describe how you would communicate an incident update to a client.", ["impact|status", "update|communicate", "next|timeline"]),
        ("How would you roll back a deployment that caused errors?", ["rollback|previous", "monitor|verify", "test|deployment"]),
    ],
    "Tech Mahindra": [
        ("Tell me about a project involving networking or web communication.", ["project|application", "network|http|api", "result|built"]),
        ("How do TCP and UDP differ, and when would you use each?", ["tcp", "udp", "reliable|latency|connection"]),
        ("A service receives duplicate messages. How would you handle them?", ["identifier|key", "deduplicate|idempotent", "store|database"]),
        ("Describe a time you coordinated work across two teams.", ["team", "coordinate|communicate", "result|deadline"]),
        ("How would you test a network service when connectivity is intermittent?", ["test", "timeout|disconnect", "retry|recover"]),
    ],
    "LTIMindtree": [
        ("Tell me about a project where you integrated two systems.", ["project|system", "api|integration", "result|built"]),
        ("How would you move data from a legacy database to a new one?", ["schema|mapping", "backup|copy", "validate|verify"]),
        ("What would you consider when designing a REST API for a mobile app?", ["endpoint|http", "validation|validate", "latency|pagination|response"]),
        ("Describe a time you adapted when project requirements changed.", ["requirement|change", "adapt|adjust", "result|learned"]),
        ("How would you test a data integration pipeline end to end?", ["source", "destination|target", "compare|validate|test"]),
    ],
    "Mphasis": [
        ("Tell me about a project where you worked with structured data.", ["project|database", "sql|data", "result|built"]),
        ("How would you use a transaction when transferring funds between accounts?", ["transaction", "commit|rollback", "atomic|balance"]),
        ("Why might a SQL query become slow as a table grows?", ["index", "query|plan", "scan|filter"]),
        ("Describe a time you clarified an ambiguous requirement.", ["requirement", "ask|clarify", "result|agreed"]),
        ("How would you test an API that updates a customer record?", ["valid|validation", "test", "response|status|database"]),
    ],
    "Persistent Systems": [
        ("Tell me about a product feature you took from idea to implementation.", ["feature|product", "built|implemented", "result|user"]),
        ("How would you design a service that processes background jobs?", ["queue|worker", "retry", "idempotent|duplicate"]),
        ("How would you choose a data structure for fast lookups?", ["hash|map", "lookup|search", "memory|complexity"]),
        ("Describe a time you improved an existing codebase.", ["refactor|improve", "test", "result|maintain"]),
        ("What would you measure to understand a feature's reliability?", ["error|failure", "latency|availability", "metrics|monitor"]),
    ],
    "Coforge": [
        ("Tell me about a time you delivered a solution for a user need.", ["user|customer", "built|solution", "result|impact"]),
        ("How would you design a booking service to prevent duplicate reservations?", ["transaction|lock", "unique|constraint", "retry|conflict"]),
        ("What is the difference between synchronous and asynchronous APIs?", ["synchronous|sync", "asynchronous|async", "wait|queue"]),
        ("Describe how you would prioritize two urgent defects.", ["impact|severity", "priority|prioritize", "communicate|team"]),
        ("How would you verify a batch file was imported correctly?", ["count|reconcile", "validate|validation", "error|reject"]),
    ],
    "L&T Technology Services": [
        ("Tell me about an engineering project involving hardware or software integration.", ["project", "hardware|software|integration", "result|tested"]),
        ("How would you debug an embedded device that reports inconsistent sensor readings?", ["sensor|reading", "test|measure", "calibrate|trace|log"]),
        ("What trade-offs would you consider in a real-time data pipeline?", ["latency|timing", "reliability|buffer", "throughput|memory"]),
        ("Describe a time you worked with a multidisciplinary team.", ["team", "coordinate|communicate", "result|learned"]),
        ("How would you validate a software component against its requirements?", ["requirement", "test", "verify|trace|coverage"]),
    ],
}
