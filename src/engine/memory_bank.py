import math
import re
from collections import Counter
from typing import List, Dict, Tuple

class MemoryBank:
    def __init__(self):
        self.memory: List[Dict[str, str]] = []

    def add_example(self, question: str, sql: str):
        self.memory.append({"question": question, "sql": sql})

    def _tokenize(self, text: str) -> List[str]:
        return re.findall(r'\w+', text.lower())

    def _cosine_similarity(self, vec1: Counter, vec2: Counter) -> float:
        intersection = set(vec1.keys()) & set(vec2.keys())
        numerator = sum([vec1[x] * vec2[x] for x in intersection])
        sum1 = sum([vec1[x]**2 for x in vec1.keys()])
        sum2 = sum([vec2[x]**2 for x in vec2.keys()])
        denominator = math.sqrt(sum1) * math.sqrt(sum2)
        return float(numerator) / denominator if denominator else 0.0

    def get_relevant_examples(self, query: str, top_k: int = 3) -> List[Dict[str, str]]:
        if not self.memory:
            return []
        
        query_tokens = Counter(self._tokenize(query))
        scored_examples = []
        
        for entry in self.memory:
            entry_tokens = Counter(self._tokenize(entry["question"]))
            score = self._cosine_similarity(query_tokens, entry_tokens)
            scored_examples.append((score, entry))
            
        scored_examples.sort(key=lambda x: x[0], reverse=True)
        return [item[1] for item in scored_examples[:top_k] if item[0] > 0]

    def format_prompt_context(self, query: str) -> str:
        examples = self.get_relevant_examples(query)
        if not examples:
            return ""
        
        prompt = "\nRelevant examples:\n"
        for ex in examples:
            prompt += f"Q: {ex['question']}\nA: {ex['sql']}\n"
        return prompt