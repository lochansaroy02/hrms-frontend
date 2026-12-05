// Modify the interface to use a generic type T for value handling
interface DropDownProps<T extends string | number | boolean = string> {
    // The selectedValue and handleSelect must use this generic type T
    selectedValue: T,
    handleSelect: (value: T) => void,
    // The options array must also use T for the value
    options: { value: T, label: string }[],
    selectValueLabel?: string,
    label?: string,
    disabled?: boolean
}

// Make the component itself generic
const DropDown = <T extends string | number | boolean = string>({
    selectedValue,
    options,
    handleSelect,
    selectValueLabel = "select value",
    label,
    disabled = false
}: DropDownProps<T>) => {
    return (
        <div className='flex flex-col gap-2 w-full'>
            <label className="text-foreground text-sm  text-nowrap" htmlFor={label}>{label}</label>
            <select
                id={label} // Good for accessibility
                className='rounded-lg w-full text-foreground px-2 py-1'
                // The select's value must be a string. We convert T to string.
                value={String(selectedValue)}
                onChange={(e) => {
                    // CRITICAL: Convert the string value back to the appropriate type T (boolean in your case).
                    // This logic is complex and usually better handled in the parent, but here's the component fix:
                    const stringValue = e.target.value;
                    let typedValue: T;

                    // This generic type handling logic is simplified for boolean/string/number:
                    if (stringValue === "true") {
                        typedValue = true as T;
                    } else if (stringValue === "false") {
                        typedValue = false as T;
                    } else if (!isNaN(Number(stringValue)) && String(Number(stringValue)) === stringValue) {
                        typedValue = Number(stringValue) as T;
                    } else {
                        typedValue = stringValue as T;
                    }

                    handleSelect(typedValue);
                }}
                disabled={disabled}
            >
                {/* We use an empty string for the placeholder's value */}
                <option className='' disabled value="">{selectValueLabel}</option>
                {
                    options.map((item, index) => (
                        <option
                            // Map value to string for HTML options
                            key={index}
                            className=' px-2'
                            value={String(item.value)}
                        >
                            {item.label}
                        </option>
                    ))
                }
            </select>
        </div>
    )
}

export default DropDown;