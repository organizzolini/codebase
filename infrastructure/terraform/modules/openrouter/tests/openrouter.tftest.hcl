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
  sempientor_models = [
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
  ]
  sempientor_guardrail_allowed_models = [
    "google/gemma-4-31b-it-20260402:free",
    "nvidia/nemotron-3-ultra-550b-a55b-20260604:free",
    "nvidia/nemotron-3.5-embed-8b:free",
    "nvidia/nemotron-3.5-embed-8b-20261021:free",
    "nvidia/nemotron-3.5-embed-1b:free",
    "nvidia/nemotron-3.5-embed-1b-20261021:free",
    "google/gemma-4-26b-a4b-it:free",
    "google/gemma-4-26b-a4b-it-20260403:free",
  ]
  sempientor_limit_usd = 5
}

run "the_guardrail_caps_the_monthly_limit_and_outputs_the_preset" {
  command = plan

  assert {
    condition     = openrouter_guardrail.refresh_documentation.limit_usd == 5 && openrouter_guardrail.refresh_documentation.reset_interval == "monthly" && output.preset_model_id == "@preset/refresh-documentation"
    error_message = "The guardrail must cap the monthly limit at $5 and output @preset/refresh-documentation."
  }
}

run "the_guardrail_allows_a_listed_non_free_model_with_the_same_cap" {
  command = plan

  variables {
    guardrail_non_free_models = ["anthropic/claude-haiku-5.5-20261007"]
  }

  assert {
    condition     = contains(openrouter_guardrail.refresh_documentation.allowed_models, "anthropic/claude-haiku-5.5-20261007") && openrouter_guardrail.refresh_documentation.limit_usd == 5
    error_message = "The guardrail must allow the listed non-free model and keep the $5 cap."
  }

  assert {
    condition     = !contains(openrouter_guardrail.sempientor.allowed_models, "anthropic/claude-haiku-5.5-20261007")
    error_message = "The sempientor guardrail must stay free only."
  }
}

run "a_non_free_model_is_refused" {
  command = plan

  variables {
    models = ["openai/gpt-4o"]
  }

  expect_failures = [var.models]
}

run "sempientor_gets_its_own_guardrail_key_and_preset" {
  command = plan

  assert {
    condition     = openrouter_guardrail.sempientor.limit_usd == 5 && openrouter_guardrail.sempientor.reset_interval == "monthly" && output.sempientor_preset_model_id == "@preset/sempientor"
    error_message = "The sempientor guardrail must cap the monthly limit at $5 and output @preset/sempientor."
  }

  assert {
    condition     = contains(openrouter_guardrail.sempientor.allowed_models, "google/gemma-4-31b-it:free") && contains(openrouter_guardrail.sempientor.allowed_models, "google/gemma-4-31b-it-20260402:free") && contains(openrouter_guardrail.sempientor.allowed_models, "nvidia/nemotron-3-ultra-550b-a55b:free") && contains(openrouter_guardrail.sempientor.allowed_models, "nvidia/nemotron-3-ultra-550b-a55b-20260604:free")
    error_message = "The sempientor guardrail must allow its preset models, dated and undated."
  }

  assert {
    condition     = contains(openrouter_guardrail.sempientor.allowed_models, "nvidia/nemotron-3.5-embed-8b:free") && contains(openrouter_guardrail.sempientor.allowed_models, "nvidia/nemotron-3.5-embed-8b-20261021:free")
    error_message = "The sempientor guardrail must allow the embedding model, dated and undated."
  }

  assert {
    condition     = openrouter_api_key.sempientor.name == "sempientor"
    error_message = "Sempientor must have its own key named sempientor."
  }
}

run "a_non_free_sempientor_model_is_refused" {
  command = plan

  variables {
    sempientor_models = ["openai/gpt-4o"]
  }

  expect_failures = [var.sempientor_models]
}
