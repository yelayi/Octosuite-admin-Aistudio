# OctoSuite v4 Development Guidelines

- **Style**: Always prioritize high-end B2B aesthetics (Olive/Dark Green theme).
- **Framework**: React with Tailwind CSS.
- **Components**: Use the centralized UI components in `components/UI.tsx`.
- **Icons**: Use the custom wrapper in `components/Icons.tsx` which leverages Lucide.
- **Modality**: Ensure all forms are responsive and accessible.
- **Docker**: The app is containerized using Nginx; avoid heavy node build steps in production.