/** The page heading and the browser tab title. */
export const PageTitle = ({ children }) => (
  <>
    <title>{`${children} | Shopzzy`}</title>
    <h1 className="h2 mb-4">{children}</h1>
  </>
);
