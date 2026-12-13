import { Link } from "react-router-dom";

const Page = ({ title, children }) => (
  <>
    <div className="page-header"><div className="container"><h1>{title}</h1></div></div>
    <section className="section"><div className="container" style={{ maxWidth: 820 }}>{children}</div></section>
  </>
);

export const Privacy = () => (
  <Page title="Privacy Policy">
    <div className="notice">Template text. Have it reviewed against the laws that apply to your business before publishing.</div>
    <h3>Information we collect</h3><p>Account details, contact messages and tourism applications you submit. Location is used on the map only with your permission and is not stored.</p>
    <h3>How we use it</h3><p>To respond to you, process applications, and run the website. Passwords are stored only as secure hashes.</p>
    <h3>Your choices</h3><p>You can ask us to correct or delete your information through the Contact page.</p>
  </Page>
);
export const Terms = () => (
  <Page title="Terms and Conditions">
    <div className="notice">Template text. Have it reviewed before publishing.</div>
    <h3>Applications</h3><p>An application is a request. It is not a confirmed booking until the company approves it.</p>
    <h3>Information accuracy</h3><p>We try to keep information accurate, but prices, availability and official requirements can change. Please confirm before travelling.</p>
  </Page>
);
export const NotFound = () => (
  <div className="container section" style={{ textAlign: "center" }}><h1>404</h1><p>Page not found.</p><Link className="btn btn-primary" to="/">Home</Link></div>
);
