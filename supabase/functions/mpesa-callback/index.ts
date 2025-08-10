import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse the request body
    const body = await req.json()
    console.log('M-Pesa callback received:', body)

    // Extract callback data
    const { Body } = body
    const { stkCallback } = Body

    if (!stkCallback) {
      throw new Error('Invalid callback format')
    }

    const {
      MerchantRequestID,
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata
    } = stkCallback

    // Process successful payment
    if (ResultCode === 0 && CallbackMetadata) {
      const metadata = CallbackMetadata.Item
      const amount = metadata.find((item: any) => item.Name === 'Amount')?.Value
      const mpesaReceiptNumber = metadata.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value
      const transactionDate = metadata.find((item: any) => item.Name === 'TransactionDate')?.Value
      const phoneNumber = metadata.find((item: any) => item.Name === 'PhoneNumber')?.Value

      // Store payment record in database
      const { data, error } = await supabaseClient
        .from('payment_records')
        .insert({
          source: 'stk_push',
          raw_data: body,
          parsed_amount: amount,
          parsed_reference: mpesaReceiptNumber,
          parsed_phone: phoneNumber?.toString(),
          parsed_timestamp: new Date(transactionDate?.toString()).toISOString(),
          is_matched: false,
          confidence_score: 1.0,
        })

      if (error) {
        console.error('Error storing payment record:', error)
        throw error
      }

      console.log('Payment record stored successfully:', data)

      // Try to match with pending sales
      await matchPaymentWithSale(supabaseClient, {
        amount,
        reference: mpesaReceiptNumber,
        phone: phoneNumber?.toString(),
        timestamp: new Date(transactionDate?.toString()).toISOString(),
      })

    } else {
      // Handle failed payment
      console.log('Payment failed:', ResultDesc)
      
      // You might want to update any pending sale records here
      // to mark them as failed
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Callback processed successfully' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error processing M-Pesa callback:', error)
    
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

// Function to match payment with pending sales
async function matchPaymentWithSale(supabaseClient: any, payment: any) {
  try {
    // Look for sales with matching amount and recent timestamp
    const { data: pendingSales, error } = await supabaseClient
      .from('sales')
      .select('*')
      .eq('payment_method', 'mpesa')
      .is('payment_reference', null)
      .eq('total_amount', payment.amount)
      .gte('created_at', new Date(Date.now() - 30 * 60 * 1000).toISOString()) // Last 30 minutes

    if (error) {
      console.error('Error fetching pending sales:', error)
      return
    }

    if (pendingSales && pendingSales.length > 0) {
      // Match with the most recent sale
      const saleToMatch = pendingSales[0]
      
      // Update the sale with payment reference
      const { error: updateError } = await supabaseClient
        .from('sales')
        .update({
          payment_reference: payment.reference,
          sync_status: 'synced'
        })
        .eq('id', saleToMatch.id)

      if (updateError) {
        console.error('Error updating sale with payment reference:', updateError)
      } else {
        console.log('Successfully matched payment with sale:', saleToMatch.id)
        
        // Update payment record to mark as matched
        await supabaseClient
          .from('payment_records')
          .update({
            matched_sale_id: saleToMatch.id,
            is_matched: true
          })
          .eq('parsed_reference', payment.reference)
      }
    }
  } catch (error) {
    console.error('Error matching payment with sale:', error)
  }
}

