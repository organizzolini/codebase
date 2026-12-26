mock_provider "openrouter" {}

variables {
  management_key      = "mock-key"
  workspace_id        = "a55a93d8-c818-5cf7-9119-f46e67835043"
  affirmancy_key_name = "Default key"
  affirmancy_key_hash = "mock-hash"
  affirmancy_guardrail_allowed_models = [
    "nvidia/nemotron-3.5-super-vl-20261015:free",
    "google/gemma-4-31b-it-20260402:free",
  ]
  affirmancy_limit_usd = 5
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

run "the_affirmancy_guardrail_caps_the_monthly_limit" {
  command = plan

  assert {
    condition     = openrouter_guardrail.affirmancy.limit_usd == 5 && openrouter_guardrail.affirmancy.reset_interval == "monthly"
    error_message = "The guardrail must cap the monthly limit at $5."
  }
}

run "the_affirmancy_guardrail_allows_a_listed_non_free_model_with_the_same_cap" {
  command = plan

  variables {
    affirmancy_guardrail_non_free_models = ["anthropic/claude-haiku-5.5-20261007"]
  }

  assert {
    condition     = contains(openrouter_guardrail.affirmancy.allowed_models, "anthropic/claude-haiku-5.5-20261007") && openrouter_guardrail.affirmancy.limit_usd == 5
    error_message = "The guardrail must allow the listed non-free model and keep the $5 cap."
  }

  assert {
    condition     = !contains(openrouter_guardrail.sempientor.allowed_models, "anthropic/claude-haiku-5.5-20261007")
    error_message = "The sempientor guardrail must stay free only."
  }
}

run "a_non_free_affirmancy_model_is_refused" {
  command = plan

  variables {
    affirmancy_guardrail_allowed_models = ["openai/gpt-4o"]
  }

  expect_failures = [var.affirmancy_guardrail_allowed_models]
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
