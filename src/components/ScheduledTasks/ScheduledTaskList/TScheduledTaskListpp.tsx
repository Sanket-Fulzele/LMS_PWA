import React, { useEffect, useState } from 'react';
import { Search, InfoCircle, Calendar, Clock, Person, GeoAlt, Phone, Truck } from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import { APIs } from '../../../services/HttpService';
import { useAuth } from '../../../context/AuthContext';
import "./scheduledTaskList.css";

export interface IPickupDetailDriverCardDTO {
  pickupId: number;
  pickupNumber?: string;
  pickupTypeId: number;
  pickupType?: string;
  requestedPickupDate: string;
  requestedTimeSlot: string;
  contactName: string;
  contactNumber: string;
  overallInstructionsForDriver?: string;
  pickupStatusId: number;
  pickupStatus?: string;
  driverId: number;
  driverName?: string;
  address?: string;
}

const TScheduledTaskList = () => {
  const { user } = useAuth() ?? {};
  const [isLoading, setIsLoading] = useState(false);
  const [scheduledTasks, setScheduledTasks] = useState<IPickupDetailDriverCardDTO[]>([]);
  const [searchCriteria, setSearchCriteria] = useState({
    pickupNumber: '',
    address: '',
    pickupType: 'All'
  });
  const [searchMode, setSearchMode] = useState<'and' | 'or'>('and');
  const navigate = useNavigate();

  const loadScheduledTasks = async (driverId: number) => {
    setIsLoading(true);
    try {
      const data = await APIs.scheduledTasks.GetPickupDetailForDriverCards(undefined, driverId);
      setScheduledTasks(data);
    } catch (error) {
      console.error('Failed to load ScheduledTasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const hasDriverRole = user?.roles?.includes(1) || user?.roles?.includes(2);
    const userId = user?.userId;

    if (hasDriverRole && userId) {
      loadScheduledTasks(userId);
    }
  }, [user?.userId]);

  const filteredScheduledTasks = scheduledTasks.filter((pickup) => {
    const matchesNumber = !searchCriteria.pickupNumber ||
      pickup.pickupNumber?.toLowerCase().includes(searchCriteria.pickupNumber.toLowerCase());
    const matchesAddress = !searchCriteria.address ||
      pickup.address?.toLowerCase().includes(searchCriteria.address.toLowerCase());
    const matchesType = !searchCriteria.pickupType ||
      searchCriteria.pickupType === 'All' ||
      pickup.pickupType === searchCriteria.pickupType;

    return searchMode === 'or'
      ? matchesNumber || matchesAddress || matchesType
      : matchesNumber && matchesAddress && matchesType;
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSearchCriteria(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleDetailsClick = (pickupId: number) => {
    navigate("/scheduledtasks/details/" + pickupId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className='scheduled-task-container'>
      <div className='task-header'>
        <h1 className='task-title'>My Scheduled Tasks</h1>
        <p className='task-subtitle'>View and manage your upcoming pickups and deliveries</p>
      </div>

      <div className='search-container'>
        <form onSubmit={handleSearch} className='search-form'>
          <div className='search-filters'>
            <div className='filter-group'>
              <label htmlFor='pickupNumber' className='filter-label'>
                <Search className='filter-icon' />
                Pickup Number
              </label>
              <input

                type='text'
                className='filter-input'
                id='pickupNumber'
                name='pickupNumber'
                value={searchCriteria.pickupNumber}
                placeholder='Enter pickup number'
                onChange={handleInputChange}
              />
            </div>

            <div className='filter-group'>
              <label htmlFor='address' className='filter-label'>
                <GeoAlt className='filter-icon' />
                Address
              </label>
              <input
                type='text'
                className='filter-input'
                id='address'
                name='address'
                value={searchCriteria.address}
                placeholder='Enter address'
                onChange={handleInputChange}
              />
            </div>

            <div className='filter-group'>
              <label htmlFor='pickupType' className='filter-label'>
                <Truck className='filter-icon' />
                Pickup Type
              </label>
              <select
                className='filter-select'
                id='pickupType'
                name='pickupType'
                value={searchCriteria.pickupType}
                onChange={handleInputChange}
              >
                <option value='All'>All Types</option>
                <option value='PickUp'>PickUp</option>
                <option value='Delivery'>Delivery</option>
              </select>
            </div>

            <div className='filter-group'>
              <label htmlFor='searchMode' className='filter-label'>
                <InfoCircle className='filter-icon' />
                Search Mode
              </label>
              <select
                id='searchMode'
                name='searchMode'
                className='filter-select'
                value={searchMode}
                onChange={e => setSearchMode(e.target.value as 'and' | 'or')}
              >
                <option value='and'>All Conditions (AND)</option>
                <option value='or'>Any Condition (OR)</option>
              </select>
            </div>
          </div>

          <button type='submit' className='search-button'>
            <Search className='search-button-icon' />
            Search Tasks
          </button>
        </form>
      </div>

      {isLoading ? (
        <div className='loading-container'>
          <div className='spinner'></div>
          <p>Loading your tasks...</p>
        </div>
      ) : filteredScheduledTasks.length === 0 ? (
        <div className='no-tasks'>
          {/* <img src='/images/no-tasks.svg' alt='No tasks found' className='no-tasks-image' /> */}
          <h3>No tasks found</h3>
          <p>Try adjusting your search criteria or check back later</p>
        </div>
      ) : (
        <div className='task-grid'>
          {filteredScheduledTasks.map((pickup) => (
            <div key={pickup.pickupId} className='task-card'>
              <div className='task-card-header'>
                <div className='task-type-badge'>
                  {pickup.pickupType}
                </div>
                <span className={`task-status ${pickup.pickupStatus?.toLowerCase().replace(' ', '-')}`}>
                  {pickup.pickupStatus}
                </span>
              </div>

              <div className='task-card-body'>
                <h3 className='task-contact'>
                  <Person className='task-icon' />
                  {pickup.contactName}
                </h3>

                <div className='task-address'>
                  <GeoAlt className='task-icon' />
                  {pickup.address}
                </div>

                <div className='task-meta'>
                  <div className='meta-item'>
                    <Calendar className='meta-icon' />
                    <span>{formatDate(pickup.requestedPickupDate)}</span>
                  </div>
                  <div className='meta-item'>
                    <Clock className='meta-icon' />
                    <span>{pickup.requestedTimeSlot}</span>
                  </div>
                  <div className='meta-item'>
                    <Phone className='meta-icon' />
                    <span>{pickup.contactNumber}</span>
                  </div>
                </div>

                <div className='task-id'>
                  <span>Task ID: #{pickup.pickupNumber}</span>
                </div>
              </div>

              <button
                className='task-details-button'
                onClick={() => handleDetailsClick(pickup.pickupId)}
              >
                <InfoCircle className='details-icon' />
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TScheduledTaskList;