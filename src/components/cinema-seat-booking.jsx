import React, { useMemo, useState, useEffect } from 'react'

const CinemaSeatBooking = ({
  layout = { rows: 8, seatsPerRow: 12, aislePosition: 5 },
  seatTypes = {
    regular: { name: 'Regular', price: 150, rows: [0, 1, 2] },
    premium: { name: 'Premium', price: 250, rows: [3, 4, 5] },
    vip: { name: 'VIP', price: 350, rows: [6, 7] },
  },
  bookedSeats = ['C3', 'C4'],
  currency = '₹',
  onBookingComplete = () => {},
  title = 'Cinema Hall Booking',
  subtitle = 'Select your preferred seats',
}) => {
  useEffect(() => {
    console.log('CinemaSeatBooking seatTypes (runtime):', seatTypes)
  }, [seatTypes])

  const colors = [
    'blue',
    'purple',
    'yellow',
    'green',
    'red',
    'indigo',
    'pink',
    'gray',
  ]
  const seatTypeKeys = useMemo(() => Object.keys(seatTypes), [seatTypes])

  const getSeatTypeForRow = (rowIndex) => {
    for (let i = 0; i < seatTypeKeys.length; i++) {
      const key = seatTypeKeys[i]
      const cfg = seatTypes[key]
      if (cfg.rows && cfg.rows.includes(rowIndex)) {
        return { type: key, color: colors[i % colors.length], ...cfg }
      }
    }
    const firstKey = seatTypeKeys[0]
    return { type: firstKey, color: colors[0], ...(seatTypes[firstKey] || {}) }
  }

  const initialSeats = useMemo(() => {
    const grid = []
    for (let r = 0; r < layout.rows; r++) {
      const rowArr = []
      const typeInfo = getSeatTypeForRow(r)
      for (let s = 0; s < layout.seatsPerRow; s++) {
        const id = `${String.fromCharCode(65 + r)}${s + 1}`
        rowArr.push({
          id,
          row: r,
          seat: s,
          label: s + 1,
          type: typeInfo.type,
          name: typeInfo.name,
          price: typeInfo.price,
          color: typeInfo.color,
          status: bookedSeats.includes(id) ? 'booked' : 'available',
          selected: false,
        })
      }
      grid.push(rowArr)
    }
    return grid
  }, [layout.rows, layout.seatsPerRow, seatTypes, bookedSeats])

  const [seats, setSeats] = useState(initialSeats)
  const [selectedSeats, setSelectedSeats] = useState([])

  useEffect(() => {
    setSeats((prev) =>
      prev.map((row) =>
        row.map((s) => ({
          ...s,
          status: bookedSeats.includes(s.id)
            ? 'booked'
            : s.status === 'booked'
            ? 'booked'
            : 'available',
          selected: bookedSeats.includes(s.id) ? false : s.selected,
        }))
      )
    )
    setSelectedSeats((prev) => prev.filter((p) => !bookedSeats.includes(p.id)))
  }, [bookedSeats])

  const colorMap = {
    blue: 'bg-blue-100 border-blue-300 text-blue-800 hover:bg-blue-200',
    purple:
      'bg-purple-100 border-purple-300 text-purple-800 hover:bg-purple-200',
    yellow:
      'bg-yellow-100 border-yellow-300 text-yellow-800 hover:bg-yellow-200',
    green: 'bg-green-100 border-green-300 text-green-800 hover:bg-green-200',
    red: 'bg-red-100 border-red-300 text-red-800 hover:bg-red-200',
    indigo:
      'bg-indigo-100 border-indigo-300 text-indigo-800 hover:bg-indigo-200',
    pink: 'bg-pink-100 border-pink-300 text-pink-800 hover:bg-pink-200',
    gray: 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-200',
  }
  const getColorClass = (c) => colorMap[c] || colorMap.blue
  const base =
    'w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 m-1 rounded-t-lg border-2 cursor-pointer transition-all duration-200 flex items-center justify-center text-xs sm:text-sm font-bold'

  const getSeatClass = (seat) => {
    if (seat.status === 'booked')
      return `${base} bg-gray-400 border-gray-500 text-gray-600 cursor-not-allowed`
    if (seat.selected)
      return `${base} bg-green-500 border-green-600 text-white transform scale-110`
    return `${base} ${getColorClass(seat.color)}`
  }

  const handleSeatClick = (r, sIdx) => {
    const seat = seats[r][sIdx]
    if (!seat || seat.status === 'booked') return
    setSeats((prev) =>
      prev.map((row, rIdx) =>
        row.map((s, idx) =>
          rIdx === r && idx === sIdx ? { ...s, selected: !s.selected } : s
        )
      )
    )
    setSelectedSeats((prev) => {
      const found = prev.find((p) => p.id === seat.id)
      if (found) return prev.filter((p) => p.id !== seat.id)
      return [...prev, { id: seat.id, price: seat.price, name: seat.name }]
    })
  }

  const renderRowSection = (rowArr, start, end) => (
    <div className="flex">
      {rowArr.slice(start, end).map((seat, idx) => (
        <div
          key={seat.id}
          onClick={() => handleSeatClick(seat.row, start + idx)}
          title={`${seat.id} - ${seat.name} - ${currency}${seat.price}`}
          className={getSeatClass(seat)}
        >
          {seat.label}
        </div>
      ))}
    </div>
  )

  const legendItems = Object.keys(seatTypes).map((k, idx) => ({
    key: k,
    ...seatTypes[k],
    color: colors[idx % colors.length],
  }))
  const total = selectedSeats.reduce((a, b) => a + (b.price || 0), 0)

  const handleBooking = () => {
    if (selectedSeats.length === 0) {
      alert('Please select seats')
      return
    }
    setSeats((prev) =>
      prev.map((row) =>
        row.map((s) =>
          selectedSeats.find((x) => x.id === s.id)
            ? { ...s, status: 'booked', selected: false }
            : s
        )
      )
    )
    onBookingComplete({
      seats: selectedSeats,
      totalPrice: total,
      seatIds: selectedSeats.map((s) => s.id),
    })
    alert(`Booked ${selectedSeats.length} seats for ${currency}${total}`)
    setSelectedSeats([])
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-2">{title}</h1>
        <p className="text-center text-gray-600 mb-6">{subtitle}</p>

        <div className="mb-6 overflow-x-auto">
          <div className="flex flex-col items-center min-w-max">
            {seats.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center mb-2">
                <span className="w-8 text-center font-bold text-gray-600 mr-4">
                  {String.fromCharCode(65 + rIdx)}
                </span>
                {renderRowSection(row, 0, layout.aislePosition)}
                <div className="w-8" />
                {renderRowSection(
                  row,
                  layout.aislePosition,
                  layout.seatsPerRow
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mb-6 p-4 bg-gray-50 rounded-lg">
          {legendItems.map((it) => (
            <div key={it.key} className="flex items-center">
              <div
                className={`w-6 h-6 border-2 rounded-t-lg mr-2 ${getColorClass(
                  it.color
                )}`}
              />
              <span className="text-sm">
                {it.name} ({currency}
                {it.price})
              </span>
            </div>
          ))}

          <div className="flex items-center">
            <div className="w-6 h-6 bg-green-500 border-2 border-green-600 rounded-t-lg mr-2" />
            <span className="text-sm">Selected</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 bg-gray-400 border-2 border-gray-500 rounded-t-lg mr-2" />
            <span className="text-sm">Booked</span>
          </div>
        </div>

        {/* Summary & Button */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h3 className="font-bold text-lg mb-2">Booking Summary</h3>
          {selectedSeats.length ? (
            <>
              <p>
                Selected Seats:{' '}
                <span className="font-medium">
                  {selectedSeats.map((s) => s.id).join(', ')}
                </span>
              </p>
              <p>
                Number:{' '}
                <span className="font-medium">{selectedSeats.length}</span>
              </p>
              <p className="text-xl font-bold text-green-600 mt-2">
                Total: {currency}
                {total}
              </p>
            </>
          ) : (
            <p className="text-gray-500">No seats selected</p>
          )}
        </div>

        <button
          onClick={handleBooking}
          disabled={!selectedSeats.length}
          className={`w-full py-3 rounded-lg font-bold text-lg ${
            selectedSeats.length
              ? 'bg-green-500 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {selectedSeats.length
            ? `Book ${selectedSeats.length} - ${currency}${total}`
            : 'Select Seats to Book'}
        </button>
      </div>
    </div>
  )
}

export default CinemaSeatBooking
