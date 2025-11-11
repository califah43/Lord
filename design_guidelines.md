# AfroSphere Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern social platforms like Instagram (visual feed), LinkedIn (professional profiles), and Spotify (music-centric UI) while maintaining unique African cultural identity.

**Design Philosophy**: Clean, vibrant, minimal with global appeal rooted in African aesthetics. Balance professional credibility with creative energy.

---

## Core Design Elements

### A. Typography
**Font Families** (via Google Fonts CDN):
- **Primary**: Inter - Body text, UI elements, forms
- **Display**: Sora - Headings, hero text, section titles
- **Accent**: Poppins - Buttons, labels, badges

**Hierarchy**:
- Hero/Page Titles: Sora, 3xl-4xl (48-56px), font-bold
- Section Headers: Sora, 2xl-3xl (32-36px), font-semibold
- Card Titles: Poppins, lg-xl (18-20px), font-medium
- Body Text: Inter, base (16px), font-normal
- Captions/Meta: Inter, sm (14px), font-normal
- Labels: Poppins, sm (14px), font-medium

### B. Layout System
**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-16
- Card gaps: gap-4 to gap-6
- Button padding: px-6 py-3

**Container Widths**:
- Max content width: max-w-7xl
- Card containers: max-w-6xl
- Form containers: max-w-2xl
- Text content: max-w-prose

**Grid Systems**:
- Feed layouts: Single column mobile, 2-3 columns desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Profile portfolios: Masonry-style grid for audio/video cards
- Dashboard metrics: 2-4 column stat cards

---

## C. Component Library

### Navigation
**Top Navigation Bar**:
- Fixed header with logo left, navigation center, user profile/notifications right
- Height: h-16
- Search bar integrated into header (expandable on mobile)
- Icons from Heroicons via CDN

**Mobile Bottom Navigation** (sticky):
- 5 primary actions: Home, Discover, Collab Match, Messages, Profile
- Icon + label combination
- Active state with accent color indicator

### Feed Components
**Content Cards**:
- Rounded corners: rounded-xl
- Shadow: shadow-md with hover:shadow-lg transition
- Audio player embedded (waveform visualization)
- Creator avatar, name, timestamp header
- Like/Comment/Share/Tip action bar footer
- Padding: p-6

**Trending Section**:
- Horizontal scrollable carousel on mobile
- Grid layout on desktop
- Featured badge with Gold accent for top content

### User Profiles
**Profile Header**:
- Cover image area (16:5 aspect ratio)
- Avatar overlapping cover (rounded-full, border-4)
- Bio, stats (followers/following/collabs), CTA buttons row
- Social links with icon badges

**Portfolio Grid**:
- Audio tracks as playable cards with artwork thumbnails
- Video content with play overlay
- Filter tabs: All / Tracks / Videos / Collaborations
- Load more infinite scroll

### Collaboration Matching
**Match Cards**:
- Large creator cards with portfolio preview
- Genre tags as colored badges (rounded-full, px-3 py-1)
- Match score indicator (if applicable)
- Quick actions: Request Collab / Message / Favorite
- Swipeable on mobile for Tinder-like UX

**Filters Panel**:
- Slide-out drawer on mobile
- Sidebar on desktop
- Toggle switches, multi-select dropdowns, range sliders
- Apply/Reset buttons

### Messaging Interface
**Chat List View**:
- Avatar + name + last message preview
- Unread badge indicator
- Timestamp right-aligned
- Search bar at top

**Chat Window**:
- Message bubbles (sender right-aligned, receiver left)
- File attachments shown as compact cards with download icons
- Voice note waveform player
- Input bar with file upload, emoji, send buttons

**Collaboration Room**:
- Stage progress indicator (Draft → Review → Final → Released)
- Shared file area with version history
- Action buttons for stage transitions

### Forms & Inputs
**Input Fields**:
- Rounded borders: rounded-lg
- Border focus state with accent color ring
- Labels above inputs (font-medium, text-sm)
- Helper text below (text-xs, muted color)
- Consistent height: h-12 for text inputs

**Buttons**:
- Primary: Electric Green background, white text, rounded-lg, px-6 py-3
- Secondary: Outlined with Deep Purple, transparent background
- Text buttons for tertiary actions
- Icon buttons: rounded-full, p-2

**File Upload**:
- Drag-and-drop zones with dashed borders
- Preview thumbnails for uploaded audio/video
- Progress bars during upload

### Monetization Components
**Tip Modal**:
- Centered overlay with preset amounts ($5, $10, $25, Custom)
- Payment method selection (Stripe integration)
- Success confirmation animation

**Subscription Cards**:
- Tiered pricing display (3 columns on desktop)
- Feature comparison list
- "Most Popular" badge for recommended tier

### Admin Dashboard
**Metrics Cards**:
- Grid of KPI cards (2x2 on mobile, 4x1 on desktop)
- Icon + value + percentage change indicator
- Minimal charts (line/bar graphs using Chart.js)

**Data Tables**:
- Sortable columns
- Pagination controls
- Action dropdown per row
- Responsive: cards on mobile, table on desktop

### Notifications
**Notification Panel**:
- Slide-in from right
- Grouped by type (Collabs, Messages, Tips, System)
- Mark as read/unread toggle
- Time-based grouping (Today, This Week, Earlier)

---

## D. Animations
**Use Sparingly**:
- Button hover: slight scale (scale-105) and shadow increase
- Card hover: shadow elevation transition
- Page transitions: fade-in on mount
- Loading states: subtle pulse or spinner (not excessive)
- Success actions: brief checkmark animation

**No Animations**:
- Avoid parallax scrolling
- No complex scroll-triggered animations
- Keep feed scrolling smooth without motion effects

---

## Images
**Hero Section** (Landing/Home):
- Full-width hero image showcasing diverse African creators collaborating
- Image: Vibrant studio scene with musicians, producers, mixing board
- Overlay: Semi-transparent gradient (dark bottom to transparent top)
- Buttons on image: Blurred background (backdrop-blur-md), no hover animations

**Profile Pages**:
- Cover photos: User-uploaded banner images (default: abstract African pattern)
- Avatar: Circular profile photo with border

**Feed Content**:
- Track artwork thumbnails (square, 1:1 ratio)
- Video preview images with play icon overlay

**Placeholder Images**:
- Use gradient backgrounds with musical icons for missing artwork
- Default avatars with user initials on colored backgrounds (using profile color palette)

---

## Visual Treatments
- Vibrant accent colors (Electric Green, Gold) used intentionally for CTAs, badges, and highlights
- Deep Purple for primary interactive elements
- Dark mode by default with Dark Gray/Black backgrounds
- White/light text on dark backgrounds for readability
- Subtle texture or pattern overlays inspired by African textiles (use sparingly as background accents)
- Card elevation hierarchy through shadow depth
- Border radius consistency: rounded-lg for cards, rounded-full for avatars/badges