output "ingress_rules" {
  description = "The host's tunnel routes in matching order."
  value       = module.public_address.ingress_rules
}

output "record" {
  description = "The public host's DNS record."
  value       = module.public_address.record
}
