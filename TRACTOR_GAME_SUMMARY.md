# 🚜 Tractor Recognition Game

A fun, interactive game that helps users learn to recognize different tractor models by matching their images with the correct brand and model name.

## Features

✅ **Interactive Gameplay**
- Display a random tractor image
- Provide 4 multiple-choice options
- Instant feedback (correct/incorrect)
- Auto-advance to next question after feedback

✅ **Score Tracking**
- Real-time score display (correct / total attempts)
- Accuracy percentage calculation
- No score persistence (as requested)

✅ **User Experience**
- Beautiful, responsive design
- Smooth animations and transitions
- Clear visual feedback:
  - ✓ Green overlay for correct answers
  - ✗ Red overlay for incorrect answers (shows correct answer)
- Mobile-friendly 2x2 button grid

✅ **Navigation**
- Link to browse full tractor gallery (`/riconosci-trattori-lista`)
- Restart button to clear score and start fresh
- Integration with existing site navigation

## Routes

- `/recognize-the-tractor` - English route
- `/riconosci-trattori` - Italian route (primary)
- `/riconosci-trattori-lista` - Tractor gallery/collection view

## Files Created/Modified

### New Files
- `src/app/pages/recognize-the-tractor/tractor-game.ts` - Game component logic
- `src/app/pages/recognize-the-tractor/tractor-game.html` - Game template
- `src/app/pages/recognize-the-tractor/tractor-game.css` - Game styling

### Modified Files
- `src/app/app.routes.ts` - Updated routing to use game component

## Game Flow

1. **Start**: Game loads with a random tractor image and 4 options
2. **Player Action**: User clicks one of the 4 answer buttons
3. **Feedback**: 
   - Correct: Green overlay with ✓ Correct!
   - Incorrect: Red overlay showing the correct answer
4. **Auto-Advance**: After 1.5 seconds, game loads next question
5. **Score Update**: Accuracy recalculated after each answer

## Technical Stack

- **Framework**: Angular (standalone components)
- **State Management**: Angular signals with computed values
- **Styling**: CSS with modern animations
- **Data Source**: `vehicles.json` (filtered for tractors with images)

## Accessibility

- Proper ARIA labels
- Keyboard navigable
- Clear visual feedback
- Focus management
- Color-coded feedback (not color-only)

## Browser Compatibility

- Works on all modern browsers
- Responsive design from mobile (1 column) to desktop (2 columns)
- Lazy-loading for tractor images

## Future Enhancements

- Difficulty levels (easy/medium/hard)
- Leaderboard with local storage
- Tractor specifications display on correct answer
- Sound effects
- Time-based challenges
- More detailed tractor information
