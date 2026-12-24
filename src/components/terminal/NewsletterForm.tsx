import React from 'react';

interface NewsletterFormProps {
  action: string;
  placeholder: string;
  button: string;
}

/** Mailchimp's embedded signup form as a plain HTML form, without its scripts or styles. */
export const NewsletterForm: React.FC<NewsletterFormProps> = ({ action, placeholder, button }) => {
  const params = new URL(action).searchParams;

  return (
    <form action={action} method="post" target="_blank" className="relative overflow-hidden flex flex-col sm:flex-row gap-2 w-full xl:w-auto xl:shrink-0">
      <input
        type="email"
        name="EMAIL"
        required
        autoComplete="email"
        aria-label={placeholder}
        placeholder={placeholder}
        className="min-w-0 sm:flex-1 xl:w-64 bg-black text-sm px-4 py-2 border border-neutral-600 rounded-none text-white placeholder-neutral-400 focus:outline-none focus:border-white"
      />
      {/* Mailchimp's bot trap: people never see it, and filling it rejects the signup. */}
      <div aria-hidden="true" className="absolute -left-[5000px]">
        <input type="text" name={`b_${params.get('u')}_${params.get('id')}`} tabIndex={-1} defaultValue="" autoComplete="off" />
      </div>
      <button type="submit" className="accent-button">
        {button}
      </button>
    </form>
  );
};
