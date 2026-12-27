import { ConfigProvider } from "antd";

// Content-only theme: the navigation keeps its existing typography.
const theme = {
  token: {
    fontFamily: '"Poppins", sans-serif',
    fontSize: 14,
    fontSizeHeading1: 26,
    fontSizeHeading2: 22,
    fontSizeHeading3: 18,
    fontSizeHeading4: 16,
    fontSizeHeading5: 14,
    lineHeight: 1.6,
  },
};

export default function AppTypography({ children }) {
  return <ConfigProvider theme={theme}>{children}</ConfigProvider>;
}
