"""Company-inspired practice questions and transparent keyword rubrics."""
import re
from .india_interview_questions import INDIA_BANK

# Each entry contains a conversational question and groups of acceptable concepts.
BANK = {
    "Google": [
        ("Tell me about a project where you solved a difficult problem. What was your approach?", ["problem|challenge", "approach|solution", "result|improved|outcome"]),
        ("Suppose a search service gets ten times more traffic. Where would you start?", ["measure|metrics|monitor", "cache|caching", "scale|replica|load"]),
        ("How would you find duplicates in a large list efficiently?", ["set|hash", "linear|o(n)", "memory|space"]),
        ("Tell me about a time you changed your mind after receiving feedback.", ["feedback", "action|changed", "result|learned"]),
        ("How would you test a new feature before rolling it out to everyone?", ["test", "experiment|canary|gradual", "metric|monitor"]),
    ],
    "Amazon": [
        ("Tell me about a time you took ownership of a customer problem.", ["customer", "action|fixed|built", "result|impact"]),
        ("How would you design an order service that handles a holiday sale?", ["queue|async", "scale|load", "inventory|stock"]),
        ("An order is retried twice. How would you avoid charging twice?", ["idempotent|idempotency", "key|identifier", "transaction|unique"]),
        ("Describe a decision you made with limited information.", ["decision", "risk|trade", "result|learned"]),
        ("How would you investigate a service that suddenly becomes slow?", ["metrics|monitor", "logs|trace", "latency|bottleneck"]),
    ],
    "Microsoft": [
        ("Tell me about a feature you built with a team. What did you contribute?", ["feature|project", "contribution|built|implemented", "result|impact"]),
        ("How would you design a collaborative document editor?", ["sync|conflict", "version|revision", "storage|database"]),
        ("What happens when two requests update the same record?", ["transaction", "lock|concurrency|version", "retry|conflict"]),
        ("Tell me about a difficult technical disagreement.", ["disagreement|disagree", "discuss|listen", "result|resolved"]),
        ("How would you make a web application more reliable?", ["test", "monitor|metrics", "retry|failover"]),
    ],
    "Meta": [
        ("Tell me about a user-facing feature you enjoyed building.", ["user", "built|implemented", "result|impact"]),
        ("How would you design a personalized activity feed?", ["ranking|rank", "cache|cacheable", "fanout|fan-out|feed"]),
        ("How would you keep a feed responsive as usage grows?", ["cache", "pagination|cursor", "scale|latency"]),
        ("Describe a time you shipped an improvement quickly.", ["improvement|feature", "trade|scope", "result|impact"]),
        ("How would you measure whether a new feed feature helps users?", ["experiment|a/b", "metric|measure", "user|feedback"]),
    ],
    "Adobe": [
        ("Tell me about a creative or visual tool you have worked on.", ["tool|project", "built|implemented", "result|impact"]),
        ("How would you design an undo feature in an editor?", ["command|history", "stack", "redo|state"]),
        ("How would you keep a large image editor responsive?", ["tile|chunk", "async|background", "memory|cache"]),
        ("Tell me about a time you improved a user workflow.", ["user|workflow", "changed|built", "result|feedback"]),
        ("How would you test an export feature across file formats?", ["test", "format", "compare|validate"]),
    ],
    "TCS / Service Majors": [
        ("Tell me about your studies and a project you completed.", ["study|college|degree", "project", "built|result"]),
        ("What is the difference between a SQL join and a subquery?", ["join", "subquery|sub query", "table|query"]),
        ("How would you explain an index to a teammate?", ["index", "lookup|search", "write|storage|trade"]),
        ("Tell me about a time you worked in a team.", ["team", "action|help|built", "result|learned"]),
        ("How would you debug a program that gives the wrong result?", ["reproduce|test", "trace|debug", "fix|verify"]),
    ],
}


ALIASES = {
    "tcs / service majors": "TCS",
    "tata consultancy services": "TCS",
    "ltimindtree (lti + mindtree)": "LTIMindtree",
    "coforge (niit tech)": "Coforge",
    "ltts": "L&T Technology Services",
}
BANK.update(INDIA_BANK)


def question_for(company, index):
    name = (company or "").strip().lower()
    name = ALIASES.get(name, name).lower()
    key = next((k for k in BANK if k.lower() == name), "Google")
    return BANK[key][min(index, 4)]


def evaluate_answer(company, index, answer):
    question, groups = question_for(company, index)
    hits = [any(re.search(r"(?<!\w)" + re.escape(term) + r"(?!\w)", answer.lower())
                for term in group.split("|")) for group in groups]
    score = round(100 * sum(hits) / len(groups)) if answer.strip() else 0
    missing = [group.split("|")[0] for group, hit in zip(groups, hits) if not hit]
    return {"score": score, "covered": sum(hits), "total": len(groups), "missing": missing,
            "question": question, "method": "Concept coverage heuristic"}
