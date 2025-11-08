import React from 'react';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
};

// This component uses a special CSS trick to make the label float
// It requires the 'peer' and 'peer-placeholder-shown' classes
export default function AuthInput({ label, id, ...props }: InputProps) {
  return (
    <div className="relative">
      <input
        id={id}
        className="peer w-full border-b border-gray-300 py-2 placeholder-transparent focus:outline-none focus:border-black"
        placeholder={label} // This is required for the trick to work
        {...props}
      />
      <label
        htmlFor={id}
        className="absolute left-0 -top-5 text-xs text-gray-500 transition-all 
                   peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2
                   peer-focus:-top-5 peer-focus:text-xs peer-focus:text-gray-500"
      >
        {label}
      </label>
    </div>
  );
}