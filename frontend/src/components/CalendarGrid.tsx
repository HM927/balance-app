import { useEffect, useRef } from "react";
import { Calendar } from "fullcalendar";
import dayGridPlugin from "fullcalendar/daygrid";
import interactionPlugin from "fullcalendar/interaction";
import themePlugin from "fullcalendar/themes/monarch";

import "fullcalendar/skeleton.css";
import "fullcalendar/themes/monarch/theme.css";
import "fullcalendar/themes/monarch/palettes/purple.css";

type Props = {
    onDateSelect: (date: string) => void;
};

export default function CalendarGrid({ onDateSelect }: Props) {
    const calendarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = calendarRef.current;

        if (!element) return;

        const calendar = new Calendar(element, {
            plugins: [themePlugin, dayGridPlugin, interactionPlugin],
            initialView: "dayGridMonth",
            headerToolbar: {
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth",
            },
            dateClick: ({ dateStr }) => onDateSelect(dateStr),
        });

        calendar.render();

        return () => calendar.destroy();
    }, [onDateSelect]);

    return <div id="react-calendar" ref={calendarRef} />
}
