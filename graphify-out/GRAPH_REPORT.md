# Graph Report - web-parangtritis  (2026-11-18)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2477 nodes · 6456 edges · 136 communities (71 shown, 65 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 175 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `522d6ba8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Community 88
- Community 89
- Community 90
- Community 91
- Community 92
- Community 93
- Community 94
- Community 97
- Community 98
- Community 99
- Community 100
- Community 101
- Community 102
- Community 103
- Community 104
- Community 105
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 112
- Community 113
- Community 114
- Community 116
- Community 117
- Community 118
- Community 120
- Community 121

## God Nodes (most connected - your core abstractions)
1. `Role` - 161 edges
2. `Transaction` - 135 edges
3. `User` - 129 edges
4. `next` - 70 edges
5. `search()` - 52 edges
6. `Ticket` - 48 edges
7. `FacilityRedemptionTest` - 43 edges
8. `forwardToLaravel()` - 42 edges
9. `react` - 40 edges
10. `DesignSystemGenerator` - 38 edges

## Surprising Connections (you probably didn't know these)
- `{closure#1}()` --references--> `Ticket`  [EXTRACTED]
  tests/Feature/GatePrintTest.php → app/Models/Ticket.php
- `{closure#3}()` --references--> `TicketFacilityEntitlement`  [EXTRACTED]
  tests/Feature/GatePrintTest.php → app/Models/TicketFacilityEntitlement.php
- `{closure#1}()` --references--> `Ticket`  [EXTRACTED]
  tests/Feature/EndToEndJourneyTest.php → app/Models/Ticket.php
- `{closure#1}()` --references--> `Ticket`  [EXTRACTED]
  tests/Feature/RedemptionTest.php → app/Models/Ticket.php
- `{closure#3}()` --references--> `Ticket`  [EXTRACTED]
  tests/Feature/RedemptionTest.php → app/Models/Ticket.php

## Import Cycles
- None detected.

## Communities (136 total, 65 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (72): RFC-6266, IdentityReportPage(), instant, SearchParams, instant, SearchParams, VehicleReportPage(), instant (+64 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (29): PaymentMethod, Cash, Simulation, PaymentStatus, Failed, Pending, Success, TransactionSource (+21 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (60): GET(), Context, POST(), Context, GET(), Context, POST(), GET() (+52 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (46): ARTIFACTS_DIR, AUTH_DIR, authStatePath(), BASE_URL, MATRIX_DIR, qaPassword(), ROLE_EMAILS, RoleKey (+38 more)

### Community 4 - "Community 4"
Cohesion: 0.10
Nodes (51): GET(), BookingHistoryPage(), instant, BookingDetailPage(), DetailRow(), instant, PaymentSimulation(), BookingTicketPrintPage() (+43 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (43): read_rows(), TestAccessibilityGuidance, TestChartsTypographyAndIcons, TestCurrentReactGuidance, TestSemanticColors, _catalog_date(), _check_app_interface_contract(), _check_catalog_contract() (+35 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (9): _detect_page_type(), format_page_override_md(), _generate_intelligent_overrides(), persist_design_system(), safe_slug(), _write_persisted_file(), format_output(), read_rows() (+1 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (16): _button_outline_text_color(), _contrast_ratio(), _derive_dark_palette(), _filter_anti_patterns_for_mode(), format_master_md(), _palette_is_dark(), _query_wants_dark(), _relative_luminance() (+8 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (3): User, PromoPolicy, TransactionPolicy

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (47): pestphp/pest-plugin, php-http/discovery, autoload, autoload-dev, psr-4, psr-4, config, allow-plugins (+39 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (29): BookingForm(), SectionHeading(), today(), VisitorRow, CounterWorkspace(), today(), FacilityWorkspace(), focusInput() (+21 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (34): dependencies, barcode-detector@^3.2.3, next@^16.4.6, qrcode.react@^4.2.0, react@19.3.0, react-dom@19.3.0, errorMessage(), formatRedeemedAt() (+26 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (32): GET(), GET(), GET(), GET(), AuthPayload, POST(), POST(), AuthPayload (+24 more)

### Community 13 - "Community 13"
Cohesion: 0.17
Nodes (6): Role, Admin, Cashier, GateStaff, Visitor, BookingTest

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (27): nextConfig, AdminLayout(), instant, CounterLayout(), instant, GateLayout(), instant, LINKS (+19 more)

### Community 15 - "Community 15"
Cohesion: 0.15
Nodes (26): VisitorRow, TransactionActions(), confirmPayment(), printTickets(), LoginPage(), onSubmit(), RegisterPage(), instant (+18 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (11): {closure#3}(), {closure#5}(), {closure#8}(), {closure#3}(), {closure#5}(), {closure#8}(), {closure#3}(), {closure#5}() (+3 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (18): _contains_phrase(), _domain_keywords(), _file_signature(), _load_csv(), _load_csv_snapshot(), _load_product_keywords(), _load_rows_or_empty(), _normalize_rtl_level() (+10 more)

### Community 19 - "Community 19"
Cohesion: 0.11
Nodes (4): DesignSystemGenerator, _resolve_dial(), TestReasoningMatch, TestReasoningContract

### Community 20 - "Community 20"
Cohesion: 0.09
Nodes (10): apply_decision_rules(), _object_without_duplicates(), parse_decision_rules(), _validate_action(), read_rows(), split_values(), style_identities(), TestGeneratedCatalogContract (+2 more)

### Community 22 - "Community 22"
Cohesion: 0.09
Nodes (7): _exact_stack_identifier(), search_stack(), TestDiagnosticsContracts, _rows(), TestNativeDesktopStackFreshness, _rows(), TestWebStackFreshness

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (18): TicketStatus, Issued, Printed, Used, Void, {closure#1}(), Ticket, {closure#4}() (+10 more)

### Community 24 - "Community 24"
Cohesion: 0.10
Nodes (6): DashboardController, DashboardFilterRequest, DashboardService, {closure#4}(), {closure#5}(), ReportPeriod

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (4): search(), TestSearchDomains, RtlFilterTest, TestStyleTaxonomy

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (4): {closure#1}(), StoreBookingRequest, StoreCounterTransactionRequest, PrintRequest

### Community 29 - "Community 29"
Cohesion: 0.13
Nodes (9): IdentityReportRowResource, TransactionReportRowResource, VisitReportRowResource, BookingSummaryResource, GateCheckinResource, TransactionResource, {closure#1}(), {closure#2}() (+1 more)

### Community 31 - "Community 31"
Cohesion: 0.12
Nodes (10): AuditLog, {closure#3}(), {closure#2}(), {closure#3}(), {closure#1}(), {closure#1}(), {closure#1}(), {closure#1}() (+2 more)

### Community 32 - "Community 32"
Cohesion: 0.15
Nodes (7): PromoController, TransactionController, PromoRequest, BookingResource, Promo, {closure#1}(), {closure#2}()

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (6): TariffController, TariffController, TransactionController, Controller, {closure#1}(), TariffCatalog

### Community 34 - "Community 34"
Cohesion: 0.13
Nodes (5): PrintController, {closure#2}(), Transaction, {closure#2}(), GatePrintService

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (11): ansi_ljust(), format_ascii_box(), add_wrapped(), wrap_text(), format_markdown(), generate_design_system(), hex_to_ansi(), _mode_support_labels() (+3 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (7): FacilityEntitlementStatus, Granted, Redeemed, Void, {closure#1}(), TicketFacilityEntitlement, {closure#2}()

### Community 38 - "Community 38"
Cohesion: 0.16
Nodes (5): BM25, _get_bm25(), _suggest_identities(), TestBm25CoreBehavior, TestTokenizer

### Community 39 - "Community 39"
Cohesion: 0.15
Nodes (5): HandlesReports, VehicleReportController, ReportFilterRequest, VehicleReportService, Csv

### Community 41 - "Community 41"
Cohesion: 0.12
Nodes (5): FacilityController, FacilityClaimRequest, FacilityLookupRequest, FacilityTicketResource, FacilityRedemptionService

### Community 42 - "Community 42"
Cohesion: 0.13
Nodes (8): {closure#2}(), {closure#3}(), {closure#6}(), {closure#7}(), {closure#8}(), {closure#1}(), {closure#2}(), {closure#3}()

### Community 43 - "Community 43"
Cohesion: 0.16
Nodes (9): {closure#1}(), {closure#2}(), {closure#3}(), {closure#1}(), {closure#2}(), {closure#1}(), {closure#2}(), {closure#3}() (+1 more)

### Community 44 - "Community 44"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 45 - "Community 45"
Cohesion: 0.18
Nodes (12): formatCheckedInAt(), GateCheckinForm(), handleSubmit(), submitToken(), Outcome, TONE_HEADINGS, TONE_STYLES, GateTone (+4 more)

### Community 46 - "Community 46"
Cohesion: 0.15
Nodes (4): {closure#1}(), CrowdStatusController, CrowdController, CrowdSetting

### Community 47 - "Community 47"
Cohesion: 0.23
Nodes (4): VisitReportController, {closure#1}(), {closure#2}(), VisitReportService

### Community 48 - "Community 48"
Cohesion: 0.15
Nodes (16): devDependencies, @playwright/test@^1.64.1, @tailwindcss/turbopack@^4, @types/node@^24.19.2, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.0.3 (+8 more)

### Community 49 - "Community 49"
Cohesion: 0.18
Nodes (12): metadata, raleway, RootLayout(), explore, services, SiteFooter(), AUTH_ROOTS, isAuthPath() (+4 more)

### Community 50 - "Community 50"
Cohesion: 0.24
Nodes (4): RedemptionController, RedemptionRequest, RedemptionResource, RedemptionService

### Community 53 - "Community 53"
Cohesion: 0.25
Nodes (3): IdentityReportController, IdentityReportService, PaginatedResponse

### Community 54 - "Community 54"
Cohesion: 0.19
Nodes (3): AuthController, RegisterRequest, UserResource

### Community 55 - "Community 55"
Cohesion: 0.17
Nodes (4): EnsureUserHasRole, {closure#1}(), {closure#3}(), {closure#4}()

### Community 57 - "Community 57"
Cohesion: 0.21
Nodes (3): BackfillFacilityEntitlements, {closure#2}(), FacilityEntitlementService

### Community 58 - "Community 58"
Cohesion: 0.21
Nodes (10): AuthModal(), AuthModalProps, AuthVariant, VARIANT_LABEL, StaffLoginForm(), StaffLoginFormProps, TouristLoginForm(), TouristLoginFormProps (+2 more)

### Community 59 - "Community 59"
Cohesion: 0.21
Nodes (12): devDependencies, concurrently@^9.0.1, laravel-vite-plugin@^2.0.0, @tailwindcss/vite@^4.0.0, vite@^7.0.7, private, $schema, type (+4 more)

### Community 61 - "Community 61"
Cohesion: 0.28
Nodes (9): contrast_ratio(), linearize(), luminance(), main(), parse_hex(), parse_pairing(), parse_reference_rows(), reference_doc_path() (+1 more)

### Community 62 - "Community 62"
Cohesion: 0.23
Nodes (5): BookingTransactionService, {closure#1}(), {closure#1}(), PricingService, PromoPricingService

### Community 63 - "Community 63"
Cohesion: 0.22
Nodes (8): HomePage(), photos, places, socials, stats, Place, PlacesCoverflow(), ScrollToTop()

### Community 64 - "Community 64"
Cohesion: 0.29
Nodes (9): _channel(), check_contrast(), contrast_ratio(), _error(), main(), relative_luminance(), _reply(), _send() (+1 more)

### Community 66 - "Community 66"
Cohesion: 0.35
Nodes (3): TransactionController, CounterTransactionResource, CounterTransactionService

### Community 67 - "Community 67"
Cohesion: 0.24
Nodes (9): check(), loadPage(), measureViewport(), results, snapshot(), { chromium }, measureNavbar(), printMeasurements() (+1 more)

### Community 68 - "Community 68"
Cohesion: 0.27
Nodes (11): formatRedeemedAt(), RedemptionWorkspace(), doLookup(), focusInput(), onLookup(), onReset(), onVerify(), refreshPreview() (+3 more)

### Community 71 - "Community 71"
Cohesion: 0.24
Nodes (3): CheckInController, CheckInRequest, GateCheckinService

### Community 72 - "Community 72"
Cohesion: 0.22
Nodes (5): _exact_match_diagnostic(), _legacy_successor_guidance(), _normalize(), _stack_query_requests_legacy(), _stack_row_filter()

### Community 73 - "Community 73"
Cohesion: 0.22
Nodes (4): PaymentSimulationOutcome, Failure, Success, SimulateBookingPaymentRequest

### Community 74 - "Community 74"
Cohesion: 0.38
Nodes (5): Error(), Error(), Error(), Error(), RouteError()

### Community 75 - "Community 75"
Cohesion: 0.38
Nodes (5): Loading(), Loading(), Loading(), Loading(), RouteLoading()

### Community 76 - "Community 76"
Cohesion: 0.36
Nodes (7): TicketBarcodeSvg(), BarcodeRun, CODE128_START_B, CODE128_STOP, code128BBars(), code128BModules(), PATTERNS

### Community 80 - "Community 80"
Cohesion: 0.38
Nodes (3): resolve(), shipped_invocations(), SkillScriptPathsTest

### Community 81 - "Community 81"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 82 - "Community 82"
Cohesion: 0.43
Nodes (6): checks, contrastRatio(), hexToRgb(), linearize(), luminance(), tokens

### Community 83 - "Community 83"
Cohesion: 0.33
Nodes (3): _exact_row_identity(), _row_identities(), _style_identity()

### Community 87 - "Community 87"
Cohesion: 0.33
Nodes (3): {closure#1}(), {closure#2}(), {closure#3}()

### Community 88 - "Community 88"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.0, eslint, eslint-config-next

### Community 120 - "Community 120"
Cohesion: 0.67
Nodes (3): tailwindcss@^4, tailwindcss@^4.0.0, tailwindcss

### Community 121 - "Community 121"
Cohesion: 0.67
Nodes (3): scripts, build, dev

## Knowledge Gaps
- **25 isolated node(s):** `RFC-6266`, `Cash`, `Simulation`, `Failed`, `Pending` (+20 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 701 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Transaction` connect `Community 34` to `Community 1`, `Community 8`, `Community 13`, `Community 16`, `Community 17`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 36`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 46`, `Community 47`, `Community 50`, `Community 51`, `Community 53`, `Community 57`, `Community 62`, `Community 65`, `Community 66`, `Community 69`, `Community 71`, `Community 78`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `RFC-6266`, `Cash`, `Simulation` to the rest of the system?**
  _25 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05890257558790594 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Community 14` to `Community 0`, `Community 2`, `Community 4`, `Community 10`, `Community 11`, `Community 12`, `Community 45`, `Community 74`, `Community 15`, `Community 48`, `Community 49`, `Community 58`, `Community 63`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.04395604395604396 - nodes in this community are weakly interconnected._
- **Why does `Role` connect `Community 13` to `Community 1`, `Community 36`, `Community 8`, `Community 16`, `Community 51`, `Community 23`, `Community 21`, `Community 54`, `Community 55`, `Community 26`, `Community 28`, `Community 30`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.050883898709985664 - nodes in this community are weakly interconnected._