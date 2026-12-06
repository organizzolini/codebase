mock_provider "openrouter" {}

variables {
  management_key                 = "mock-key"
  workspace_id                   = "a55a93d8-c818-5cf7-9119-f46e67835043"
  refresh_documentation_key_name = "Default key"
  refresh_documentation_key_hash = "mock-hash"
  models = [
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
  ]
  guardrail_allowed_models = [
    "google/gemma-4-31b-it-20260402:free",
    "nvidia/nemotron-3-ultra-550b-a55b-20260604:free",
  ]
  refresh_documentation_limit_usd = 5
  preset_slug                     = "refresh-documentation"
}

run "the_guardrail_caps_the_monthly_limit_and_outputs_the_preset" {
  command = plan

  assert {
    condition     = openrouter_guardrail.refresh_documentation.limit_usd == 5 && openrouter_guardrail.refresh_documentation.reset_interval == "monthly" && output.preset_model_id == "@preset/refresh-documentation"
    error_message = "The guardrail must cap the monthly limit at $5 and output @preset/refresh-documentation."
  }
}

run "a_non_free_model_is_refused" {
  command = plan

  variables {
    models = ["openai/gpt-4o"]
  }

  expect_failures = [var.models]
}
