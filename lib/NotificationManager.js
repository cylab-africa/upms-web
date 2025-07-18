import { toast } from 'sonner';

export default class NotificationManager {
	static notify({ message, type = "info", duration = 3000 }) {
		const options = { duration };
		
		switch(type) {
			case "info":
				toast.info(message, options);
				break;
			case "warning":
				toast.warning(message, options);
				break;
			case "success":
				toast.success(message, options);
				break;
			case "error":
				toast.error(message, options);
				break;
			default:
				toast(message, options);
		}
	}
}