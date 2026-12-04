import { Link } from "react-router-dom";

export function DemoTitle({ linked = true }: { linked?: boolean }) {
  const title = <span className="demo-title">Smart Collections Demo</span>;
  return linked ? <Link to="/posts" className="demo-title-link">{title}</Link> : title;
}
