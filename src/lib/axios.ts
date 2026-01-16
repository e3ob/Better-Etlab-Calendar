"use server"
import { SurveyL1, SurveyQuestions, Surveys, SurveySubmit1, User } from '@/types'
import axios from 'axios'
import { getMonth, getYear } from "date-fns"

const ApiHandler = axios.create(
    {
        baseURL: "https://icet.etlab.in/androidapp/app",
        headers: {
            // Referer: "https://icet.etlab.in/androidapp",
            Host: "icet.etlab.in",
        }
    }
)

async function getAttendance(user: User, date: Date) {
    const { data } = await ApiHandler.post("/attendancebydayperiod", {
        "month": getMonth(date) + 1,
        "semester": user.sem_id,
        "year": getYear(date),
    }, {
        headers: {
            "Authorization": `Bearer ${user.access_token}`
        }
    })
    return data
}

async function getAllSurveys(user: User) {
    const { data } = await ApiHandler.post<Array<Surveys>>("/survey", {}, {
        headers: {
            "Authorization": `Bearer ${user.access_token}`,
        }
    })
    return data
}

async function submitSurvey5(survey: Surveys, user: User) {
    const { data } = await ApiHandler.post<Array<SurveyQuestions>>("/surveyquestions", {
        "survey_id": survey.survey_id,
    }, {
        headers: {
            "Authorization": `Bearer ${user.access_token}`
        }
    })
    const params = new URLSearchParams()
    params.append("AnswerDetail[remark]", "Great");
    params.append("survey_id", survey.survey_id);
    data.forEach((question) => {
        params.append(`Option[${question.qid}]`, question.option[0]);
    })

    await ApiHandler.post("/submitsurvey", params.toString(), {
        headers: {
            Authorization: `Bearer ${user.access_token}`
        }
    })
}

async function submitSurvey1(survey: SurveySubmit1, user: User) {
    const { data } = await ApiHandler.post<Array<SurveyQuestions>>("/surveyquestions",
        {
            "survey_id": survey.survey_id,
            "subject_id": survey.subject_id,
            "teacher_id": survey.teacher_id
        }
        , {
            headers: {
                "Authorization": `Bearer ${user.access_token}`
            }
        })
    const params = new URLSearchParams()
    params.append("survey_id", survey.survey_id);
    params.append("subject_id", survey.subject_id);
    params.append("teacher_id", survey.teacher_id);
    data.forEach((question) => {
        question && question.type == "1" && params.append(`Option[${question.qid}]`, question.option[0]);
    })

    await ApiHandler.post("/submitsurvey", params.toString(), {
        headers: {
            Authorization: `Bearer ${user.access_token}`
        }
    })
}

async function getSurveyQ1(surveys: Surveys[], user: User) {
    const d = await Promise.all(surveys.map(async (s) => {
        const { data } = await ApiHandler.post<SurveyL1[]>("surveyteacherlist", {
            "survey_id": s.survey_id
        }, {
            headers: {
                Authorization: `Bearer ${user.access_token}`

            }
        })
        return data.map((item) => ({ ...item, survey_id: s.survey_id, type: s.type }));
    }))
    return d
}

export {
    ApiHandler,
    getAttendance,
    getAllSurveys,
    submitSurvey5,
    submitSurvey1,
    getSurveyQ1
}