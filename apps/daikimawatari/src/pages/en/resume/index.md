---
layout: ../../../layouts/ResumePage.astro
title: "Resume"
description: "Resume of Daiki Mawatari."
lang: en
pair: resume
---

Daiki Mawatari

Databricks MVP 2026 | Data Science Team Manager | Data Engineer | MLOps Engineer

[Website](/en/) | [LinkedIn](https://www.linkedin.com/in/daikimawatari/) | [GitHub](https://github.com/i9wa4)

## 1. Professional Summary

I have worked in software development since 2016 and in data engineering and MLOps since 2022. I currently manage the Data Science Team at GENDA.

At GENDA, I have built data platforms for the group companies and improved the development and operating environment for machine learning. After managing the Data Engineering Team, I moved to my current role. Alongside project management, hiring, and 1:1s, I also design and build data platforms and machine learning systems.

I was named a Databricks MVP in 2026. I also write technical articles, give talks, and develop open-source software. As a contractor, I improve PIVOT's data platform.

## 2. Core Skills

- Management: team management, project management, hiring, 1:1s, code review, technical handoff
- Data platforms: Databricks, Snowflake, BigQuery, dbt Core, dbt platform, Airflow (MWAA)
- MLOps and AI: DataRobot, Snowpark ML, Databricks Notebooks, Jupyter Kernel, MCP, AI coding agents
- Cloud and IaC: AWS, Google Cloud, Azure, Terraform, HCP Terraform, CloudFormation
- Development environment: Git, GitHub, CI/CD, Dependabot, Renovate, Docker, Nix, mise
- Programming languages: Python, Go, SQL, C, C++, Shell Script

## 3. Professional Experience

### 3.1. GENDA Inc. | Manager in the Data Management Department (assigned to the Data Science Team) / Data Engineer / MLOps Engineer

[Details (Japanese)](/ja/resume/05-genda/)

Nov 2024 - Present | Full-time

I develop and operate the data platforms and machine learning systems of the GENDA group, which expands its business through M&A.

- I managed the Data Engineering Team from April to September 2026 and have managed the Data Science Team since October 2026. I handle project progress checks, task assignment, 1:1s, code review, and hiring.
- I automated the daily generation and delivery of sales reports for the karaoke business and set up daily and monthly reports on missing data. I also worked on shared dbt models and reviewed the aggregation logic of dashboards.
- With the team, I built the data platform for the currency exchange machine business and set up a dedicated Databricks environment. I am now developing a pipeline that automates the calculation and delivery of exchange rates.
- With the team, I migrated the machine learning development environment from AWS ECS to Databricks. This removed the container build that every code change used to require and made it possible to verify training and inference code in notebooks.
- I developed the open-source [jupyter-databricks-kernel](https://github.com/i9wa4/jupyter-databricks-kernel), which runs notebooks on Databricks from local editors and AI tools. For the team's analysis and development environment, I set up code checks, CI/CD, and dependency management.

### 3.2. PIVOT Inc. | Freelance Data Engineer

[Details (Japanese)](/ja/resume/07-pivot/)

Jun 2025 - Present | Contract

- I develop and improve the BigQuery and dbt models used for KPI reports, referral analysis, and GA4 and ULIZA tracking.
- I changed window-function-heavy processing that failed from running out of memory into a JOIN-based design, cutting the run time of a major model from 51-90 minutes to a few minutes.
- I improved user identification and tracking in GA4 and implemented an incremental model that follows users over their full history, from anonymous visits to after login.
- I reviewed merge keys, partitioning, and clustering to improve BigQuery MERGE processing.

### 3.3. hacomono Inc. | Data Engineer

[Details (Japanese)](/ja/resume/04-hacomono/)

Apr 2024 - Oct 2024 | Full-time

- As the only data engineer, I handled data transfer for customer-facing and internal DWHs using BigQuery and Embulk, infrastructure operations on AWS and Google Cloud, configuration changes with Terraform and Terragrunt, and data delivery.
- I investigated RDS metrics and transfer logs and tuned the Embulk configuration to stabilize batch transfers.
- I moved BigQuery access control from manual grants to dataset-level management with Terraform.
- I validated real-time transfer from RDS MySQL to BigQuery with Datastream and documented its behavior during failures and recovery.

### 3.4. CNS HOKKAIDO Co., Ltd. | Data Engineer / MLOps Engineer

[Details (Japanese)](/ja/resume/03-cnsh/)

Apr 2022 - Mar 2024 | Full-time

- I migrated 50 customer behavior prediction workflows from on-premises infrastructure to AWS, Snowflake, and DataRobot.
- I migrated processing built on the Snowflake Python API and Jupyter Notebook to dbt Core, which made dependencies between models visible and improved code readability and maintainability.
- I led a small team that evaluated a migration from DataRobot to Snowpark ML, comparing cost, performance, and security.
- I improved the parallel execution of a Bayesian visitor count forecast covering about 200 stores, so processing finished in about 2 days against a requirement of 4 days or less.

### 3.5. Shinko Shoji LSI Design Center Co., Ltd. | Embedded Software Engineer

[Details (Japanese)](/ja/resume/02-sld/)

Aug 2018 - Mar 2022 | Full-time

- I handled requirements, design, implementation, and testing of automotive and industrial firmware. I developed an update function for traction control, inverter control for a sprayer, and an operation controller.
- I used C, assembler, Renesas and GHS toolchains, RH850, RL78, QAC, and winAMS.
- I automated the formatting of more than 30 test specifications used by 5 people. I also created customer-facing analysis materials in Python and taught a course on CAN communication.

### 3.6. Okuma Corporation | Windows Application Engineer

[Details (Japanese)](/ja/resume/01-okuma/)

Apr 2016 - Jul 2018 | Full-time

- I handled UI requirements, testing, user inquiries, defect fixes, and performance improvements for a Windows CAD/CAM application for CNC machine tools.

## 4. Education

- Bachelor of Science in Mathematics, Hokkaido University

## 5. Certifications

- Apr 2023: Japan Statistical Society Certificate Grade 2
- Mar 2015: TOEIC 805

## 6. Speaking and Writing

### 6.1. Talks

- October 15, 2026: [AI, tmux, and Me: Where We Stand in 2026](/ja/slides/2026-10-15-terminal-night-3-tmux/)
- September 15, 2026: [How Analysts Use Claude Code with Databricks](/ja/slides/2026-09-15-claude-code-databricks/)
  - [Speaker Profile: uma-chan | Data Community LT Festival](https://ltfes.datayokocho.info/todanvol1_uma-chan/)
- June 30, 2026: [Harness Engineering Through the Lens of Context Design](/ja/slides/2026-06-30-context-design-harness/)
- March 6, 2026: [Challenges and Solutions for Writing Robust Code with Databricks](/ja/slides/2026-03-06-kenro-py/)
- January 27, 2026: [Operational Tips for Distributing Coding Agents with Mosaic AI Gateway](https://speakerdeck.com/genda/jedai-2026-meetup-ai-coding-mawatari)
- December 22, 2025: [Databricks Permission Management for Enabling Data Use at GENDA as M&A Expands](https://speakerdeck.com/genda/aeon-tech-hub-22-mawatari)
- December 12, 2025: [Making Data Scientists' Development Environments AI-Ready with a Jupyter Kernel for Databricks](https://speakerdeck.com/genda/data-ai-world-tour-tokyo-after-party-mawatari)
- November 7, 2025: [Migrating GENDA's Machine Learning Environment from AWS to Databricks](/ja/slides/2025-11-07-tamesare-data-sapporo-uma-chan/)
- May 22, 2025: [Recommended Cursor Settings and How to Let Cursor Handle Data Analysis](/ja/slides/2025-05-22-midas-cursor-tips/)

### 6.2. Writing

- March 24, 2026: [Before and After Introducing Databricks to GENDA's Data Platform](https://findy-tools.io/products/databricks/11/164)
- October 31, 2025: [Designing dbt Incremental Models to Promote Data Analysis: Lower-Cost All-Period Tracking](https://zenn.dev/pivotmedia/articles/pivot-incremental-friendly-dbt-model)
- September 1, 2025: [Improving GENDA's Data Scientist Development Experience: Migrating from AWS ECS to Databricks](https://zenn.dev/genda_jp/articles/724a597e8f18ff)
- June 25, 2025: [Becoming a Hub for Growth: Data Platforms and MLOps that Accelerate GENDA's Data-Driven Organization](https://note.com/genda_jp/n/n94def6811d47)
- October 8, 2024: [Data Platform Architecture Feature Covering 39 Companies: Tool Selection Points and Use Cases](https://findy-tools.io/articles/data-review/28)
- August 21, 2024: [hacomono BigQuery Adoption Case Study](https://findy-tools.io/products/bigquery/49/231)
- July 2, 2024: [Data Transfer Challenges and Future Plans in hacomono's Data Platform](https://techblog.hacomono.jp/entry/2024/07/02/1100)

### 6.3. Awards

- August 12, 2026: Databricks MVP 2026
  - [Databricks MVP 2026 Credential](https://credentials.databricks.com/a6c07ff2-6101-474c-8d4a-941d78794199)
  - [GENDA official announcement](https://zenn.dev/genda_jp/articles/cca9cbba54d06f)
- March 24, 2026: JEDAI Order 2026 Knight
  - [JEDAI Order 2026 Award Recipients](https://usergroups.databricks.com/v0/forum/databricks-japan-user-group-27/topic/jedai-order-2026-受賞者一覧-118/)
  - [GENDA official announcement](https://zenn.dev/genda_jp/articles/e3f6da7d2224c1)
