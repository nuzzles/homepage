mock_provider "aws" {
  mock_resource "aws_cloudfront_function" {
    override_during = plan
  }
}
mock_provider "cloudflare" {}

run "routing" {
  command = plan

  variables {
    environment = "prod"
    aws_region  = "us-east-1"
  }
}
