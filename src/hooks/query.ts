import { getAttendance, getAllSurveys, getSurveyQ1 } from "@/lib/axios";
import { Attendance, Surveys, User } from "@/types";
import { useQuery } from "@tanstack/react-query";

const useGetAttendance = (user: User, date: Date) => {
    return useQuery<Attendance>({
        queryKey: ["attendance", date],
        queryFn: async ({ queryKey }) => {
            const [, date] = queryKey;
            return await getAttendance(user, date as Date);
        },
        retry: false,
    })
}

const useGetAllSurveys = (user: User) => {
    return useQuery({
        queryKey: ["surveys"],
        queryFn: async () => {
            return await getAllSurveys(user);
        }
        ,
        retry: false,
    })
}
const useGetAllQuestions = (surveys: Surveys[] | undefined, user: User) => {
    return useQuery({
        queryKey: ["survey-key"],
        queryFn: async () => {
            if (!surveys || surveys.length === 0) {
                return [];
            }
            return await getSurveyQ1(surveys.filter((s) => s.type === "1" && s.survey_id !== ""), user)
        }
    })
}

export {
    useGetAttendance,
    useGetAllSurveys,
    useGetAllQuestions
}