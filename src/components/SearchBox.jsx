import { useState } from 'react';
import { Button, InputAdornment, TextField } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

export default function SearchBox({ value, onChange, onSearch, loading, ready }) {
  const [validationMessage, setValidationMessage] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const city = value.trim();
    if (city.length < 2) {
      setValidationMessage('Enter at least 2 characters to search.');
      return;
    }
    setValidationMessage('');
    onSearch(city);
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <TextField
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          if (validationMessage) setValidationMessage('');
        }}
        placeholder="Search any Indian city..."
        aria-label="Search a city"
        error={Boolean(validationMessage)}
        helperText={validationMessage || (ready ? 'Try Delhi, Mumbai, Bengaluru...' : 'Add your API key to enable weather search.')}
        disabled={!ready}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon className="search-field-icon" />
              </InputAdornment>
            )
          }
        }}
      />
      <Button
        type="submit"
        variant="contained"
        disabled={loading || !ready}
        startIcon={<SearchRoundedIcon />}
        className="search-submit"
      >
        {loading ? 'Finding...' : 'Find weather'}
      </Button>
    </form>
  );
}
