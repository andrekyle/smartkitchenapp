# Afrika Tikkun Kitchen Inventory - Product Requirements Document

Afrika Tikkun Kitchen Inventory is a comprehensive inventory management system that monitors stock procurement and usage while providing AI-powered fraud detection, wastage alerts, and meal planning optimization for community kitchen operations.

**Experience Qualities**:
1. **Vigilant** - Proactive monitoring and intelligent alerting prevents issues before they become problems
2. **Transparent** - Clear visibility into all procurement activities, stock levels, and cost breakdowns builds trust
3. **Efficient** - Streamlined workflows and smart recommendations optimize kitchen operations and meal planning

**Complexity Level**: Complex Application (advanced functionality, accounts)
- Advanced AI fraud detection algorithms, real-time inventory tracking, cost analysis, and meal planning optimization require sophisticated data processing and state management across multiple interconnected features.

## Essential Features

### Inventory Dashboard
- **Functionality**: Real-time overview of stock levels, recent transactions, and key metrics
- **Purpose**: Provides immediate situational awareness for kitchen managers
- **Trigger**: User opens application or navigates to main dashboard
- **Progression**: Load dashboard → Display stock summary cards → Show recent activity feed → Highlight alerts/warnings
- **Success criteria**: All current stock levels visible within 2 seconds, critical alerts prominently displayed

### Stock Management
- **Functionality**: Add/edit inventory items, track purchases, monitor usage, view stock history
- **Purpose**: Maintain accurate inventory records and enable informed purchasing decisions
- **Trigger**: User selects "Manage Stock" or clicks on specific item
- **Progression**: View stock list → Filter/search items → Select item → Edit details/add transaction → Save changes → Update totals
- **Success criteria**: All transactions recorded with timestamps, stock calculations automatically updated

### AI Fraud Detection
- **Functionality**: Analyze procurement patterns for anomalies, flag suspicious transactions, generate fraud risk scores
- **Purpose**: Prevent financial losses and ensure procurement integrity
- **Trigger**: Automatic analysis on new purchases, manual review request
- **Progression**: Transaction submitted → AI analysis → Risk assessment → Alert generation (if needed) → Investigation workflow
- **Success criteria**: Anomalies detected within 5 minutes, fraud indicators clearly explained

### Low Stock Alerts
- **Functionality**: Monitor inventory levels, predict depletion dates, generate reorder recommendations
- **Purpose**: Prevent stockouts and ensure continuous kitchen operations
- **Trigger**: Stock levels fall below thresholds, weekly review cycles
- **Progression**: Check stock levels → Calculate usage rates → Predict depletion → Generate alerts → Suggest orders
- **Success criteria**: Alerts generated 3-5 days before stockout, reorder quantities suggested

### Meal Planning & Costing
- **Functionality**: Plan meals based on available stock, calculate cost per meal, optimize ingredient usage
- **Purpose**: Maximize nutrition while minimizing costs and waste
- **Trigger**: User initiates meal planning session or requests cost analysis
- **Progression**: Select meal planning period → Choose meal types → Calculate ingredients needed → Check stock availability → Generate shopping list → Calculate total costs
- **Success criteria**: Cost per meal calculated accurately, ingredient optimization suggestions provided

## Edge Case Handling

- **Negative Stock Values**: Display warnings and require manager approval for corrections
- **Missing Supplier Data**: Allow "Unknown Supplier" entries with verification prompts
- **Date Inconsistencies**: Flag future-dated purchases and validate chronological order
- **Duplicate Entries**: Detect similar transactions and prompt for confirmation
- **Zero-Cost Items**: Highlight free/donated items separately in reports
- **Invalid UOM**: Standardize units and provide conversion suggestions

## Design Direction

The design should feel professional yet approachable - like a trusted financial advisor's office meets a modern kitchen. Clean, data-rich interfaces that inspire confidence through precision while remaining warm and human-centered for daily kitchen staff use.

## Color Selection

Triadic color scheme (three equally spaced colors) representing trust, efficiency, and freshness to reflect the kitchen environment while maintaining professional credibility for financial oversight.

- **Primary Color**: Deep Forest Green (oklch(0.45 0.12 156)) - Communicates trust, stability, and growth
- **Secondary Colors**: 
  - Warm Terracotta (oklch(0.65 0.15 45)) - Represents warmth and nourishment
  - Steel Blue (oklch(0.55 0.08 245)) - Conveys reliability and precision
- **Accent Color**: Vibrant Orange (oklch(0.75 0.18 65)) - Attention-grabbing for alerts and important actions
- **Foreground/Background Pairings**:
  - Background (Clean White oklch(0.98 0 0)): Dark Forest Text (oklch(0.25 0.08 156)) - Ratio 8.2:1 ✓
  - Card (Light Gray oklch(0.96 0.02 156)): Primary Text (oklch(0.25 0.08 156)) - Ratio 7.8:1 ✓
  - Primary (Deep Forest oklch(0.45 0.12 156)): White Text (oklch(0.98 0 0)) - Ratio 5.1:1 ✓
  - Secondary (Warm Terracotta oklch(0.65 0.15 45)): Dark Text (oklch(0.25 0.08 45)) - Ratio 4.9:1 ✓
  - Accent (Vibrant Orange oklch(0.75 0.18 65)): Dark Text (oklch(0.25 0.08 65)) - Ratio 6.2:1 ✓

## Font Selection

Typography should convey precision and trustworthiness while remaining highly legible for data-intensive displays and accessible to diverse kitchen staff education levels.

- **Typographic Hierarchy**:
  - H1 (Page Titles): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter SemiBold/24px/normal spacing
  - H3 (Subsections): Inter Medium/18px/normal spacing
  - Body Text: Inter Regular/16px/relaxed line height (1.6)
  - Data Tables: Inter Regular/14px/tabular numbers
  - Captions/Labels: Inter Medium/12px/uppercase tracking

## Animations

Subtle, purposeful animations that reinforce data relationships and guide attention to important changes without distracting from critical information analysis.

- **Purposeful Meaning**: Smooth transitions communicate data relationships, gentle pulses highlight urgent alerts, progress indicators show AI analysis status
- **Hierarchy of Movement**: Critical alerts get attention-drawing animation, data updates use subtle fades, navigation transitions are swift and confident

## Component Selection

- **Components**: 
  - Tables for inventory lists with sorting/filtering
  - Cards for dashboard metrics and alerts
  - Dialogs for transaction entry and editing
  - Badges for stock status and fraud risk levels
  - Progress bars for stock depletion indicators
  - Accordion for detailed transaction history
  - Tabs for switching between inventory views
- **Customizations**: 
  - AI Alert component with severity levels
  - Stock Level Gauge with color-coded thresholds
  - Transaction Timeline component
  - Cost Calculator widget
- **States**: 
  - Buttons: Default, hover with subtle lift, active press, loading with spinner, disabled grayed
  - Inputs: Clean borders with focus highlights, error states with red accent, success with green check
  - Data rows: Hover highlighting, selected state, expandable details
- **Icon Selection**: 
  - Phosphor icons for consistency - Package for inventory, Warning for alerts, TrendUp for analytics, ChefHat for meal planning
- **Spacing**: 
  - Consistent 4px base unit scaling (4, 8, 16, 24, 32, 48px)
  - Generous whitespace in data tables for readability
- **Mobile**: 
  - Horizontal scrolling data tables with sticky columns
  - Collapsible navigation for mobile
  - Touch-friendly button sizing (44px minimum)
  - Priority-based content showing most critical information first