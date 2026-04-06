import { CalendarProvider, ExpandableCalendar } from 'react-native-calendars';
import { colors } from '../theme/colors';

export const CalendarHeader = ({ onDateSelect, children }: any) => {
    return (
        <CalendarProvider
            date={new Date().toISOString().split('T')[0]}
            onDateChanged={(date) => onDateSelect(date)}
        >
            <ExpandableCalendar
                firstDay={1}
                closeOnDayPress={false} // <--- ОЦЕЙ РЯДОК ФІКСУЄ ЙОГО
                theme={{
                    calendarBackground: colors.background,
                    dayTextColor: colors.text,
                    selectedDayBackgroundColor: colors.accent,
                    dotColor: colors.accent,
                    todayTextColor: colors.accent,
                    monthTextColor: colors.text,
                    textDisabledColor: '#333333', // Щоб неактивні дні не зливалися
                }}
            />
            {children}
        </CalendarProvider>
    );
};