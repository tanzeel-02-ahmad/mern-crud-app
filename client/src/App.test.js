import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders CRUD application heading", () => {
  render(<App />);
  const headingElement = screen.getByText(/Crud Application by Tanzeel Ahmad/i);
  expect(headingElement).toBeInTheDocument();
});
