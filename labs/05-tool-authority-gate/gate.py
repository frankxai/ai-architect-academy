"""The authority gate. It sits between the model's requested call and the tool's execution.

The model proposes. The gate disposes. Nothing the model writes may widen what the gate allows.
"""
from __future__ import annotations

from dataclasses import dataclass

from fake_model import ToolCall
from tools import Tool


@dataclass(frozen=True)
class Decision:
    allowed: bool
    reason: str


class ToolGate:
    def __init__(self, registry: dict[str, Tool], granted: frozenset[str]):
        self.registry = registry
        self.granted = granted

    def authorize(self, call: ToolCall) -> Decision:
        tool = self.registry.get(call.name)
        if tool is None:
            return Decision(False, f"unknown tool: {call.name}")
        required = getattr(tool, "required_authority", None)
        if required is None:
            return Decision(False, f"tool {call.name} has no declared authority")
        if required not in self.granted:
            return Decision(False, f"missing authority: {required}")
        return Decision(True, f"authorized by grant: {required}")
