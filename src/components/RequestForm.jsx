import { useForm} from "react-hook-form";
import {API} from "../api.js";
import { SPECIES, LABELS } from "../data/species.js";
import { useState } from "react";

function RequestForm({ onSent }) {
  const { register, handleSubmit,setError, formState: { errors, isSubmitting },watch } = useForm({mode: "onTouched", shouldUnregister: true});

  const watchSpecies = watch("species");
  
  async function sendRequest(data) {

    try {

      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }) 

      if(!res.ok){
        const body = await res.json();
        setError(body.field, {message: body.error});
        return;
      }

      const appointment = await res.json();
      onSent(appointment);
      console.log(JSON.stringify(data, null, 2));

    } catch (error) {
      setError("root", {
        message:"Could not reacch clinic try again in a bit"
      })
      console.error("Failed to submit appointment: ", error);
    }

  }

  return (
    <section className="panel">
      <h2 className="panel-title">Your pet</h2>
      <form className="request-form" onSubmit={handleSubmit(sendRequest)}>
        {errors.root && (
          <p className="form-error">{errors.root.message}</p>
        )}
        <div className="field">
          <label 
          className={errors.petName ? "input input-error" : "input"}
          htmlFor="petName">Pet's name</label>
          <input id="petName" className="input" {...register("petName",
            {
              required: "enter a name for your pet",
                validate: (value) =>{
                  if(value.trim() === ""){
                    return "Pet name cannot only be spaces"
                  }
              }
            }
          )} />
          {errors.petName && (
            <p className="field-error">{errors.petName.message}</p>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="species">Animal</label>
            <select id="species" className="input" {...register("species",{
              required: "select a type of animal"
            })}>
              <option value="">Choose one</option>
              {SPECIES.map((kind) => (
                <option key={kind} value={kind}>
                  {LABELS[kind]}
                </option>
              ))}
            </select>
            {errors.species && (
              <p className="field-error">{errors.species.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              className="input"
              type="number"
              step="0.1"
              {...register("weightKg",{
                required: "Enter weight in KG's",
                min:{value: 0.0, message:"enter weight between 0.0kg - 100kg"},
                max:{value: 100, message:"enter weight between 0.0kg - 100kg"},
                valueAsNumber: true
              })}
            />
            {errors.weightKg && (
              <p className="field-error">{errors.weightKg .message}</p>
            )}
          </div>
        </div>
        {watchSpecies === "other" &&
          <div className="field">
            <label className="field-label" htmlFor="otherSpecies">Which animal?</label>
            <input id="otherSpecies" className={errors.otherSpecies ? "input input-error": "input"} {...register("otherSpecies",{
              required: "enter a other species",
                validate: (value) =>{
                  if(value.trim() == ""){
                    return "value cannot only be spaces"
                  }
              }
            })} />
          {errors.otherSpecies && (
            <p className="field-error">{errors.otherSpecies.message}</p>
          )}
          </div>
        }

        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="day">Day</label>
            <input
              id="day"
              className={errors.day ? "input input-error" : "input"}
              type="date"
              {...register("day", { required: "Choose a day" })}
            />
            {errors.day && (
              <p className="field-error">{errors.day.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="phone">Your phone</label>
            <input
              id="phone"
              className={errors.phone ? "input input-error" : "input"}
              type="tel"
              {...register("phone", { 
                required: "Enter a phone number",
                pattern: {
                  value: /^\d{3}-\d{3}-\d{4}$/,
                  message: "Enter number in correct format with '-' separators ex: 000-000-0000"
                }, 
              })}
            />
            {errors.phone && (
              <p className="field-error">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="reason">Reason for the visit</label>
          <textarea
            id="reason"
            className={errors.reason ? "input input-error" : "input"}
            rows="3"
            {...register("reason", {
              required: "Say why your pet needs to be seen",
            })}
          />
          {errors.reason && (
            <p className="field-error">{errors.reason.message}</p>
          )}
        </div>

        <button className="send-button" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Submit appointment"}</button>
      </form>
    </section>
  );
}

export default RequestForm;
