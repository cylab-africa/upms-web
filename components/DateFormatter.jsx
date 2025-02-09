export default function formatDate(dateString, includeTime = false) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");

    if (includeTime) {
        const time =
            date.getHours().toString().padStart(2, "0") +
            ":" +
            date.getMinutes().toString().padStart(2, "0") +
            ":" +
            date.getSeconds().toString().padStart(2, "0");
        return `${year}-${month}-${day} ${time}`;
    }
    return `${year}-${month}-${day}`;
}
