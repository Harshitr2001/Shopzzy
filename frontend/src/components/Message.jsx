/** A centred message for empty pages, errors and finished steps. Children are the next steps. */
export const Message = ({ icon, title, text, children, ...props }) => (
  <div className="text-center py-5" {...props}>
    {icon}
    <h1 className="h3">{title}</h1>
    {text && <p className="text-secondary mb-4">{text}</p>}
    {children}
  </div>
);
