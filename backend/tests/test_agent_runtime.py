import tempfile
import unittest
from pathlib import Path

from app.agent_runtime import AgentRuntime


class AgentRuntimeTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.runtime = AgentRuntime(root / "state.db", root / "agents")
        self.agent = "user_123"

    def tearDown(self):
        self.tmp.cleanup()

    def test_memory_persists_between_runtime_instances(self):
        self.runtime.write_memory(self.agent, "# Preferences\nLikes concise updates.")
        second = AgentRuntime(Path(self.tmp.name) / "state.db", Path(self.tmp.name) / "agents")
        self.assertIn("concise updates", second.read_memory(self.agent))

    def test_sensitive_action_requires_explicit_approval(self):
        task = self.runtime.create_task(self.agent, "Send an email to the supplier")
        approval = self.runtime.require_approval(
            self.agent, task["id"], "send_email", {"to": "supplier@example.com"}
        )
        self.assertEqual(approval["status"], "pending")
        self.assertEqual(self.runtime.get_task(self.agent, task["id"])["status"], "waiting_approval")
        result = self.runtime.resolve_approval(self.agent, approval["id"], False)
        self.assertEqual(result["status"], "denied")
        self.assertEqual(self.runtime.get_task(self.agent, task["id"])["status"], "cancelled")

    def test_safe_action_does_not_create_approval(self):
        task = self.runtime.create_task(self.agent, "Research public information")
        self.assertIsNone(self.runtime.require_approval(
            self.agent, task["id"], "web_search", {"query": "public topic"}
        ))

    def test_agent_ids_cannot_escape_workspace(self):
        with self.assertRaises(ValueError):
            self.runtime.read_memory("../other-user")


if __name__ == "__main__":
    unittest.main()
