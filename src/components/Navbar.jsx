import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { setScannedTableId } from '../actions/actions';
import SearchIcon from '@mui/icons-material/Search';
import './navbar.scss';

const Navbar = ({ tableNo, setScannedTableId }) => {
  const [merchantName, setMerchantName] = useState(
    localStorage.getItem('merchantName') || ''
  );

  const [searchTerm, setSearchTerm] = useState(
    localStorage.getItem('foodSearchTerm') || ''
  );

  useEffect(() => {
    const API_URL = process.env.REACT_APP_API_URL;

    const fetchMerchantName = async () => {
      try {
        const merchantId = localStorage.getItem('merchantId');

        if (!merchantId) {
          console.error('Merchant ID not found in local storage');
          return;
        }

        const response = await fetch(
          `${API_URL}/foods/mfoods?merchantId=${merchantId}`
        );

        const data = await response.json();

        const name =
          data?.[0]?.merchantId?.name ||
          data?.[0]?.merchantId?.username ||
          localStorage.getItem('merchantName') ||
          'Merchant';

        setMerchantName(name);
        localStorage.setItem('merchantName', name);
      } catch (error) {
        console.error('Error fetching merchant name in Navbar:', error);
      }
    };

    fetchMerchantName();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    localStorage.setItem('foodSearchTerm', value);

    window.dispatchEvent(
      new CustomEvent('foodSearchChanged', { detail: value })
    );
  };

  return (
    <header className="navbar">
      <div className="leftside">
        <h1>{merchantName || tableNo || 'Merchant'}</h1>
      </div>

      <div className="search">
        <div className="search-input-wrapper">
          <SearchIcon className="search-icon" />
          <input
            type="text"
            placeholder="Search food..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      <div className="rightside"></div>
    </header>
  );
};

const mapStateToProps = () => ({
  tableNo: localStorage.getItem('tableNo'),
});

const mapDispatchToProps = (dispatch) => ({
  setScannedTableId: (tableData) => dispatch(setScannedTableId(tableData)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Navbar);