export const PAGE = {
  width: 612,   // Letter size
  height: 792,
  margin: {
    top: 50,
    left: 50,
    right: 50,
    bottom: 50
  }
};

export const FONTS = {
  title: { size: 18, font: 'Helvetica-Bold' },
  heading: { size: 14, font: 'Helvetica-Bold' },
  subheading: { size: 12, font: 'Helvetica-Bold' },
  body: { size: 10, font: 'Helvetica' },
  small: { size: 8, font: 'Helvetica' }
};

export const COLORS = {
  primary: '#FF6B00',    // AliExpress orange
  text: '#333333',
  lightGray: '#CCCCCC',
  darkGray: '#666666',
  white: '#FFFFFF'
};

export const SPACING = {
  section: 20,
  paragraph: 10,
  line: 5
};

export function getContentWidth() {
  return PAGE.width - PAGE.margin.left - PAGE.margin.right;
}

export function getContentHeight() {
  return PAGE.height - PAGE.margin.top - PAGE.margin.bottom;
}
